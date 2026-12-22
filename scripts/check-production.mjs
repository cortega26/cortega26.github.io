import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  routeGroups,
  SITE_ORIGIN,
  alternatesFor,
  groupForPath,
  prototypeOnlyRoutes,
} from '../src/data/routes.ts';
import { parseSkillFrontmatter, SCHEMA_URI, SKILL_NAME_RE } from './sync-agent-skills.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CSP_DOC_PATH = path.resolve(__dirname, '../docs/cloudflare-security-headers.md');

const ATTEMPTS = 3;
const RETRY_DELAY_MS = 2000;
const REQUEST_TIMEOUT_MS = 15000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const normalizeUrl = (url) => (url.endsWith('/') ? url : `${url}/`);
const normalizePath = (pathname) => {
  if (!pathname) return '/';
  const withLeading = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
};

function parseBase(argv) {
  const flagIndex = argv.indexOf('--base');
  const raw = flagIndex === -1 ? SITE_ORIGIN : argv[flagIndex + 1];
  if (!raw) throw new Error('--base requires a URL argument');
  const url = new URL(raw);
  return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
}

function parseFlags(argv) {
  return {
    requireAgentEdge:
      argv.includes('--require-agent-edge') || process.env.REQUIRE_AGENT_EDGE === '1',
    requireDnsAid: argv.includes('--require-dns-aid') || process.env.REQUIRE_DNS_AID === '1',
  };
}

async function drain(response) {
  try {
    await response.body?.cancel();
  } catch {
    // response already consumed or unusable — nothing to drain
  }
}

async function fetchWithRetry(url, options = {}) {
  let lastError;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (response.status < 500) return response;
      lastError = new Error(`HTTP ${response.status}`);
      await drain(response);
    } catch (error) {
      lastError = error;
    }
    if (attempt < ATTEMPTS) await sleep(RETRY_DELAY_MS);
  }
  throw lastError;
}

function extractLocs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g)].map((match) => match[1]);
}

function extractFirstDataLayerStub(html) {
  const regex = /<script([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const attrs = match[1] || '';
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const inner = match[2];
    if (inner.includes('window.dataLayer')) return inner;
  }
  return null;
}

function sha256Base64(text) {
  return 'sha256-' + createHash('sha256').update(text, 'utf8').digest('base64');
}

export function verifyCspStub(html, pinnedTokens) {
  const stub = extractFirstDataLayerStub(html);
  if (stub === null) return { ok: false, computed: null, reason: 'no inline <script> containing window.dataLayer' };
  const computed = sha256Base64(stub);
  if (pinnedTokens.length === 0) return { ok: false, computed, reason: 'no sha256 tokens in pinned doc' };
  return pinnedTokens.includes(computed)
    ? { ok: true, computed, reason: 'match' }
    : { ok: false, computed, reason: `live=${computed} pinned=[${pinnedTokens.join(', ')}]` };
}

/** Detect noindex on the deployed prototype rather than inlining a fragile regexp. */
export function hasNoindexMeta(html) {
  return /<meta\s+name="robots"\s+content="[^"]*\bnoindex\b/i.test(html);
}

// ── Agent discovery validators (pure helpers, unit-tested offline) ──────────

/** Validate an Agent Skills Discovery RFC 0.2.0 index document. */
export function validateSkillsIndex(index) {
  const problems = [];
  if (!index || typeof index !== 'object' || Array.isArray(index)) {
    return { problems: ['index is not a JSON object'] };
  }
  if (index.$schema !== SCHEMA_URI) problems.push(`$schema must be ${SCHEMA_URI}`);
  if (!Array.isArray(index.skills) || index.skills.length === 0) {
    problems.push('skills must be a non-empty array');
    return { problems };
  }
  const seen = new Set();
  for (const [i, skill] of index.skills.entries()) {
    const label = typeof skill?.name === 'string' && skill.name ? skill.name : `skills[${i}]`;
    if (typeof skill?.name !== 'string' || skill.name.length === 0 || skill.name.length > 64 || !SKILL_NAME_RE.test(skill.name)) {
      problems.push(`${label}: invalid name`);
    }
    if (seen.has(skill?.name)) problems.push(`${label}: duplicate name`);
    seen.add(skill?.name);
    if (skill?.type !== 'skill-md' && skill?.type !== 'archive') {
      problems.push(`${label}: type must be skill-md or archive`);
    }
    if (typeof skill?.description !== 'string' || skill.description.trim() === '' || skill.description.length > 1024) {
      problems.push(`${label}: description must be 1-1024 characters`);
    }
    const urlOk =
      typeof skill?.url === 'string' &&
      (skill.url.startsWith('https://') || skill.url.startsWith('/.well-known/agent-skills/'));
    if (!urlOk) problems.push(`${label}: url must be absolute HTTPS or under /.well-known/agent-skills/`);
    if (skill?.type === 'skill-md' && typeof skill?.url === 'string' && !skill.url.endsWith('/SKILL.md')) {
      problems.push(`${label}: skill-md url must end with /SKILL.md`);
    }
    if (typeof skill?.digest !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(skill.digest)) {
      problems.push(`${label}: digest must be sha256:<64 lowercase hex>`);
    }
  }
  return { problems };
}

/** Fetch and verify SKILL.md artifacts referenced by an Agent Skills index. */
export async function verifySkillsArtifacts(index, fetchImpl = fetch, { limit = 3 } = {}) {
  const problems = [];
  const skills = (Array.isArray(index?.skills) ? index.skills : [])
    .filter((skill) => skill?.type === 'skill-md' && typeof skill.url === 'string')
    .slice(0, limit);
  if (skills.length === 0) return { problems: ['no skill-md artifacts to verify'], checked: 0 };
  let checked = 0;
  for (const skill of skills) {
    const label = skill.name ?? 'skill';
    const url = skill.url.startsWith('/') ? `${SITE_ORIGIN}${skill.url}` : skill.url;
    try {
      const response = await fetchImpl(url);
      if (response.status !== 200) {
        problems.push(`${label}: SKILL.md returned HTTP ${response.status}`);
        try {
          await response.body?.cancel?.();
        } catch {
          // ignore body drain errors
        }
        continue;
      }
      const raw = typeof response.arrayBuffer === 'function'
        ? Buffer.from(await response.arrayBuffer())
        : Buffer.from(await response.text(), 'utf8');
      checked += 1;
      if (raw.length === 0) problems.push(`${label}: SKILL.md is empty`);
      const digest = `sha256:${createHash('sha256').update(raw).digest('hex')}`;
      if (skill.digest !== digest) problems.push(`${label}: digest mismatch (expected ${skill.digest}, got ${digest})`);
      let frontmatter;
      try {
        frontmatter = parseSkillFrontmatter(raw.toString('utf8'));
      } catch (error) {
        problems.push(`${label}: ${error.message}`);
        continue;
      }
      if (frontmatter.name !== skill.name) problems.push(`${label}: frontmatter name "${frontmatter.name}" does not match index`);
      if (frontmatter.description !== skill.description) problems.push(`${label}: frontmatter description does not match index`);
    } catch (error) {
      problems.push(`${label}: ${error.message}`);
    }
  }
  return { problems, checked };
}

/** Validate an ARD / AI Catalog document (specVersion 0.9 structure). */
export function validateAiCatalog(catalog, { domain = 'tooltician.com' } = {}) {
  const problems = [];
  if (!catalog || typeof catalog !== 'object' || Array.isArray(catalog)) {
    return { problems: ['ai-catalog is not a JSON object'] };
  }
  if (typeof catalog.specVersion !== 'string' || !/^\d+\.\d+$/.test(catalog.specVersion)) {
    problems.push('specVersion must be a Major.Minor string');
  }
  if (catalog.host !== undefined) {
    if (!catalog.host || typeof catalog.host !== 'object') problems.push('host must be an object');
    else {
      if (typeof catalog.host.displayName !== 'string' || catalog.host.displayName.trim() === '') {
        problems.push('host.displayName is required');
      }
      if (catalog.host.identifier !== undefined && (typeof catalog.host.identifier !== 'string' || catalog.host.identifier.trim() === '')) {
        problems.push('host.identifier must be a non-empty string when present');
      }
    }
  }
  if (!Array.isArray(catalog.entries) || catalog.entries.length === 0) {
    problems.push('entries must be a non-empty array');
    return { problems };
  }
  const escaped = domain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const identifierRe = new RegExp(`^urn:air:${escaped}:[a-z0-9._/-]+(?::[a-z0-9._/-]+)?$`);
  const seen = new Set();
  for (const [i, entry] of catalog.entries.entries()) {
    const label = typeof entry?.identifier === 'string' && entry.identifier ? entry.identifier : `entries[${i}]`;
    if (typeof entry?.identifier !== 'string' || !identifierRe.test(entry.identifier)) {
      problems.push(`${label}: identifier must be urn:air:${domain}:<name>[:<kind>] in lowercase`);
    }
    if (seen.has(entry?.identifier)) problems.push(`${label}: duplicate identifier`);
    seen.add(entry?.identifier);
    if (typeof entry?.type !== 'string' || !/^[a-z]+\/[a-z0-9.+-]+(?:\s*;.*)?$/i.test(entry.type)) {
      problems.push(`${label}: type must be a media type`);
    }
    const hasUrl = Object.hasOwn(entry ?? {}, 'url');
    const hasData = Object.hasOwn(entry ?? {}, 'data');
    if (hasUrl === hasData) problems.push(`${label}: must contain exactly one of url or data`);
    if (hasUrl && (typeof entry.url !== 'string' || !/^https:\/\//.test(entry.url))) {
      problems.push(`${label}: url must be an absolute HTTPS URL`);
    }
    if (typeof entry?.displayName !== 'string' || entry.displayName.trim() === '') {
      problems.push(`${label}: displayName is required`);
    }
    if (
      !Array.isArray(entry?.representativeQueries) ||
      entry.representativeQueries.length < 2 ||
      entry.representativeQueries.length > 5 ||
      !entry.representativeQueries.every((query) => typeof query === 'string' && query.trim() !== '')
    ) {
      problems.push(`${label}: representativeQueries must contain 2-5 non-empty strings`);
    }
  }
  return { problems };
}

/** True when a Link response header includes a segment with the given rel. */
export function linkHeaderHasRel(value, rel) {
  if (typeof value !== 'string' || !value) return false;
  for (const part of value.split(/,(?=\s*<)/)) {
    const target = /<([^>]+)>/.exec(part);
    if (!target || !target[1].trim()) continue;
    const relMatch = /;\s*rel\s*=\s*(?:"([^"]*)"|([^\s;,]+))/i.exec(part);
    const rels = (relMatch?.[1] ?? relMatch?.[2] ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    if (rels.includes(rel.toLowerCase())) return true;
  }
  return false;
}

/** Vary/header token check (comma-separated, case-insensitive). */
export function headerIncludesToken(value, token) {
  if (typeof value !== 'string') return false;
  return value
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .includes(token.toLowerCase());
}

/** True when a DoH JSON response contains a DNS-AID SVCB/HTTPS record with alpn. */
export function dnsAidHasIndexRecord(dohJson) {
  const answers = Array.isArray(dohJson?.Answer) ? dohJson.Answer : [];
  return answers.some(
    (answer) =>
      (answer.type === 64 || answer.type === 65) &&
      typeof answer.data === 'string' &&
      /(?:^|\s)alpn=/i.test(answer.data),
  );
}

function linkTags(html) {
  return [...html.matchAll(/<link\b[^>]*>/gi)].map((match) => match[0]);
}

function attr(tag, name) {
  const match = new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'i').exec(tag);
  return match ? match[1] : undefined;
}

const failures = [];
const warnings = [];

function fail(name, detail = '') {
  failures.push(name);
  console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ''}`);
}

function pass(message) {
  console.log(`PASS: ${message}`);
}

function warn(name, detail = '') {
  warnings.push(name);
  console.warn(`WARN: ${name}${detail ? ` — ${detail}` : ''}`);
}

function assessAgentCheck(ok, name, detail, strict) {
  if (ok) {
    pass(name);
    return true;
  }
  const suffix = strict ? '' : ' (pending operator edge/DNS step; see docs/agent-readiness.md)';
  if (strict) fail(name, detail);
  else warn(name, `${detail}${suffix}`);
  return false;
}

// Prototype-only pages are intentionally omitted from public sitemap and hreflang.
function validatePrototypeSitemap(liveUrls, prototype) {
  if (liveUrls === null) return;
  const isIndexed = liveUrls.some((url) => normalizePath(new URL(url).pathname) === prototype.path);
  if (isIndexed) {
    fail(`prototype sitemap exclusion: ${prototype.id}`, `${prototype.path} must remain out of the public sitemap`);
  }
}

async function validatePrototypePage(base, prototype) {
  try {
    const response = await fetchWithRetry(`${base}${prototype.path}`);
    if (response.status !== 200) {
      fail(`prototype HTTP: ${prototype.id}`, `expected 200, got ${response.status}`);
      await drain(response);
      return;
    }

    const html = await response.text();
    if (!hasNoindexMeta(html)) {
      fail(`prototype noindex: ${prototype.id}`, 'missing robots noindex on deployed page');
      return;
    }

    pass(`prototype ${prototype.id}: HTTP 200 and noindex verified`);
  } catch (error) {
    fail(`prototype HTTP: ${prototype.id}`, error.message);
  }
}

async function validatePrototypeRoutes(base, liveUrls) {
  for (const prototype of prototypeOnlyRoutes) {
    validatePrototypeSitemap(liveUrls, prototype);
    await validatePrototypePage(base, prototype);
  }
}

async function main() {
  const base = parseBase(process.argv.slice(2));
  const flags = parseFlags(process.argv.slice(2));
  console.log(`Production check: ${base} (route registry: ${SITE_ORIGIN})\n`);

  const expectedPaths = new Set();
  for (const group of routeGroups) {
    for (const p of [group.paths.en, group.paths.es, group.paths.xDefault]) {
      if (p) expectedPaths.add(normalizePath(p));
    }
  }

  let liveUrls = null;
  try {
    const indexResponse = await fetchWithRetry(`${base}/sitemap-index.xml`);
    if (indexResponse.status !== 200) {
      fail('sitemap: sitemap-index.xml reachable', `expected 200, got ${indexResponse.status}`);
    } else {
      const children = extractLocs(await indexResponse.text());
      if (children.length === 0) {
        fail('sitemap: sitemap-index.xml lists child sitemaps', 'no <loc> found');
      } else {
        const collected = [];
        let childrenOk = true;
        for (const child of children) {
          try {
            const childResponse = await fetchWithRetry(child);
            if (childResponse.status !== 200) {
              fail('sitemap: child sitemap reachable', `${child} → expected 200, got ${childResponse.status}`);
              childrenOk = false;
              continue;
            }
            collected.push(...extractLocs(await childResponse.text()));
          } catch (error) {
            fail('sitemap: child sitemap reachable', `${child} → ${error.message}`);
            childrenOk = false;
          }
        }
        if (childrenOk) liveUrls = [...new Set(collected.map(normalizeUrl))];
      }
    }
  } catch (error) {
    fail('sitemap: sitemap-index.xml reachable', error.message);
  }

  if (liveUrls !== null) {
    const livePaths = new Set(liveUrls.map((url) => normalizePath(new URL(url).pathname)));
    const missing = [...expectedPaths].filter((p) => !livePaths.has(p)).sort();
    const extra = [...livePaths].filter((p) => !expectedPaths.has(p)).sort();
    if (missing.length === 0 && extra.length === 0) {
      pass(`sitemap set matches route registry (${livePaths.size} URLs)`);
    } else {
      if (missing.length > 0) fail('sitemap: no missing URLs', `missing: ${missing.join(', ')}`);
      if (extra.length > 0) fail('sitemap: no extra URLs', `extra: ${extra.join(', ')}`);
    }

    const total = liveUrls.length;
    let ok200 = 0;
    let parityOk = 0;
    for (const url of liveUrls) {
      const normalizedUrl = normalizeUrl(url);
      let response;
      try {
        response = await fetch(normalizedUrl, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
      } catch (error) {
        fail(`http: ${normalizedUrl}`, error.message);
        continue;
      }
      if (response.status !== 200) {
        fail(`http: ${normalizedUrl}`, `expected 200, got ${response.status}`);
        await drain(response);
        continue;
      }
      ok200 += 1;
      const html = await response.text();
      const tags = linkTags(html);

      const canonical = tags
        .map((tag) => ({ rel: attr(tag, 'rel'), href: attr(tag, 'href') }))
        .find((link) => link.rel === 'canonical')?.href;
      let canonicalOk = false;
      if (!canonical) {
        fail(`canonical: ${normalizedUrl}`, 'no <link rel="canonical">');
      } else if (!canonical.startsWith(SITE_ORIGIN)) {
        fail(`canonical: ${normalizedUrl}`, `href does not start with ${SITE_ORIGIN} (${canonical})`);
      } else if (normalizeUrl(canonical) !== normalizedUrl) {
        fail(`canonical: ${normalizedUrl}`, `href ${canonical} does not match fetched URL`);
      } else {
        canonicalOk = true;
      }

      const group = groupForPath(normalizePath(new URL(normalizedUrl).pathname));
      let hreflangOk = false;
      if (!group) {
        fail(`hreflang: ${normalizedUrl}`, 'path is not in the route registry');
      } else {
        const expected = alternatesFor(group.id)
          .map(({ hreflang, href }) => `${hreflang}=${normalizeUrl(href)}`)
          .sort()
          .join('|');
        const actual = tags
          .map((tag) => ({ rel: attr(tag, 'rel'), lang: attr(tag, 'hreflang'), href: attr(tag, 'href') }))
          .filter((link) => link.rel === 'alternate' && link.lang && link.href)
          .map(({ lang, href }) => `${lang}=${normalizeUrl(href)}`)
          .sort()
          .join('|');
        if (expected !== actual) {
          fail(`hreflang: ${normalizedUrl}`, `expected ${expected} — actual ${actual}`);
        } else {
          hreflangOk = true;
        }
      }

      if (canonicalOk && hreflangOk) parityOk += 1;
    }
    if (total > 0 && ok200 === total) pass(`${ok200}/${total} URLs returned 200`);
    if (total > 0 && parityOk === total) pass(`hreflang/canonical parity for ${parityOk} pages`);
  }

  await validatePrototypeRoutes(base, liveUrls);

  let homeHtml = null;
  let homeHeaders = null;
  try {
    const response = await fetchWithRetry(`${base}/`);
    if (response.status !== 200) {
      fail('headers: GET /', `expected 200, got ${response.status}`);
      await drain(response);
    } else {
      homeHeaders = response.headers;
      homeHtml = await response.text();
      const required = [
        ['content-security-policy', null],
        ['strict-transport-security', null],
        ['x-content-type-options', 'nosniff'],
        ['referrer-policy', null],
        ['permissions-policy', null],
      ];
      const problems = [];
      for (const [name, expectedValue] of required) {
        const value = response.headers.get(name);
        if (!value) problems.push(`${name} missing`);
        else if (expectedValue !== null && value.trim() !== expectedValue) {
          problems.push(`${name}: expected "${expectedValue}", got "${value}"`);
        }
      }
      if (problems.length === 0) pass('security headers present on /');
      else fail('security headers on /', problems.join('; '));
    }
  } catch (error) {
    fail('headers: GET /', error.message);
  }

  if (homeHtml !== null) {
    let pinned = null;
    try {
      const doc = await fs.readFile(CSP_DOC_PATH, 'utf8');
      pinned = doc.match(/sha256-[A-Za-z0-9+/=]+/g) || [];
    } catch (error) {
      fail('CSP inline stub hash', `cannot read ${CSP_DOC_PATH}: ${error.message}`);
    }
    if (pinned !== null) {
      const result = verifyCspStub(homeHtml, pinned);
      if (result.ok) pass('CSP inline stub hash matches pinned doc');
      else fail('CSP inline stub hash', result.reason);
    }
  }

  {
    const problems = [];
    try {
      const robots = await fetchWithRetry(`${base}/robots.txt`);
      if (robots.status !== 200) {
        problems.push(`/robots.txt → expected 200, got ${robots.status}`);
        await drain(robots);
      } else {
        const body = await robots.text();
        if (!body.includes('Sitemap:')) problems.push('/robots.txt body does not include "Sitemap:"');
        if (!/^Content-Signal:\s*ai-train=(yes|no),\s*search=(yes|no),\s*ai-input=(yes|no)\s*$/m.test(body)) {
          problems.push('/robots.txt missing Content-Signal for ai-train/search/ai-input');
        }
        if (!/^Agentmap:\s*\S+\.well-known\/ai-catalog\.json\s*$/m.test(body)) {
          problems.push('/robots.txt missing Agentmap directive for ai-catalog.json');
        }
      }
    } catch (error) {
      problems.push(`/robots.txt → ${error.message}`);
    }

    try {
      const llms = await fetchWithRetry(`${base}/llms.txt`);
      if (llms.status !== 200) problems.push(`/llms.txt → expected 200, got ${llms.status}`);
      await drain(llms);
    } catch (error) {
      problems.push(`/llms.txt → ${error.message}`);
    }

    try {
      const pricing = await fetchWithRetry(`${base}/pricing/`);
      if (pricing.status !== 404) problems.push(`/pricing/ → expected 404, got ${pricing.status}`);
      await drain(pricing);
    } catch (error) {
      problems.push(`/pricing/ → ${error.message}`);
    }

    if (problems.length === 0) pass('fixed paths (/robots.txt with Content-Signal + Agentmap, /llms.txt, /pricing/ → 404)');
    else fail('fixed paths', problems.join('; '));
  }

  // ── Agent discovery static assets (hard checks once deployed) ─────────────

  let catalogHeaders = null;
  {
    const problems = [];

    try {
      const response = await fetchWithRetry(`${base}/.well-known/security.txt`);
      if (response.status !== 200) {
        problems.push(`/.well-known/security.txt → expected 200, got ${response.status}`);
        await drain(response);
      } else {
        const body = await response.text();
        if (!/^Contact:/im.test(body)) problems.push('/.well-known/security.txt missing Contact:');
      }
    } catch (error) {
      problems.push(`/.well-known/security.txt → ${error.message}`);
    }

    let skillsIndex = null;
    try {
      const response = await fetchWithRetry(`${base}/.well-known/agent-skills/index.json`);
      if (response.status !== 200) {
        problems.push(`/.well-known/agent-skills/index.json → expected 200, got ${response.status}`);
        await drain(response);
      } else {
        const body = await response.text();
        try {
          skillsIndex = JSON.parse(body);
          for (const problem of validateSkillsIndex(skillsIndex).problems) {
            problems.push(`agent-skills: ${problem}`);
          }
        } catch (error) {
          problems.push(`agent-skills index.json: invalid JSON (${error.message})`);
        }
      }
    } catch (error) {
      problems.push(`/.well-known/agent-skills/index.json → ${error.message}`);
    }
    if (skillsIndex) {
      const verified = await verifySkillsArtifacts(skillsIndex, (url) => fetchWithRetry(url), { limit: 3 });
      for (const problem of verified.problems) problems.push(`agent-skills: ${problem}`);
    }

    let catalog = null;
    try {
      const response = await fetchWithRetry(`${base}/.well-known/ai-catalog.json`, {
        headers: { Accept: 'application/ai-catalog+json, application/json' },
      });
      if (response.status !== 200) {
        problems.push(`/.well-known/ai-catalog.json → expected 200, got ${response.status}`);
        await drain(response);
      } else {
        catalogHeaders = response.headers;
        const body = await response.text();
        try {
          catalog = JSON.parse(body);
          for (const problem of validateAiCatalog(catalog).problems) {
            problems.push(`ai-catalog: ${problem}`);
          }
        } catch (error) {
          problems.push(`ai-catalog: invalid JSON (${error.message})`);
        }
      }
    } catch (error) {
      problems.push(`/.well-known/ai-catalog.json → ${error.message}`);
    }
    if (catalog && Array.isArray(catalog.entries)) {
      for (const entry of catalog.entries) {
        if (typeof entry?.url !== 'string') continue;
        try {
          const response = await fetchWithRetry(entry.url);
          if (response.status !== 200) {
            problems.push(`ai-catalog entry ${entry.identifier}: ${entry.url} → expected 200, got ${response.status}`);
          }
          await drain(response);
        } catch (error) {
          problems.push(`ai-catalog entry ${entry.identifier}: ${error.message}`);
        }
      }
    }

    try {
      const response = await fetchWithRetry(`${base}/assets/js/webmcp.js`);
      if (response.status !== 200) {
        problems.push(`/assets/js/webmcp.js → expected 200, got ${response.status}`);
        await drain(response);
      } else {
        const body = await response.text();
        if (!body.includes('registerTool') || !body.includes('naturalLanguageProperties')) {
          problems.push('/assets/js/webmcp.js does not contain WebMCP registration code');
        }
      }
    } catch (error) {
      problems.push(`/assets/js/webmcp.js → ${error.message}`);
    }

    for (const markdownPath of ['/index.md', '/en/index.md', '/en/services/python-automation/index.md']) {
      try {
        const response = await fetchWithRetry(`${base}${markdownPath}`);
        if (response.status !== 200) {
          problems.push(`${markdownPath} → expected 200, got ${response.status}`);
          await drain(response);
          continue;
        }
        const type = (response.headers.get('content-type') || '').toLowerCase();
        const body = await response.text();
        if (!type.startsWith('text/markdown')) problems.push(`${markdownPath} content-type is ${type || '(missing)'}, expected text/markdown`);
        if (!body.trimStart().startsWith('---\n')) problems.push(`${markdownPath} does not start with YAML frontmatter`);
      } catch (error) {
        problems.push(`${markdownPath} → ${error.message}`);
      }
    }

    if (problems.length === 0) {
      pass('agent static assets (security.txt, Agent Skills + SKILL.md, ai-catalog + URLs, webmcp.js, Markdown twins)');
    } else {
      fail('agent static assets', problems.join('; '));
    }
  }

  // ── Operator-dependent edge/DNS checks (tolerant unless flags set) ────────

  {
    const link = homeHeaders?.get('link') ?? '';
    assessAgentCheck(
      linkHeaderHasRel(link, 'ai-catalog') && linkHeaderHasRel(link, 'describedby'),
      'agent edge: / response Link header advertises ai-catalog + describedby',
      `Link: ${link || '(missing)'}`,
      flags.requireAgentEdge,
    );

    const homeVary = homeHeaders?.get('vary') ?? '';
    assessAgentCheck(
      headerIncludesToken(homeVary, 'accept'),
      'agent edge: HTML / response Vary includes Accept',
      `Vary: ${homeVary || '(missing)'}`,
      flags.requireAgentEdge,
    );

    let markdownOk = false;
    let markdownDetail = '';
    try {
      const response = await fetchWithRetry(`${base}/`, {
        headers: { Accept: 'text/markdown', 'Cache-Control': 'no-cache' },
      });
      const contentType = response.headers.get('content-type') ?? '';
      const vary = response.headers.get('vary') ?? '';
      const body = await response.text();
      markdownOk =
        response.status === 200 &&
        /^text\/markdown\b/i.test(contentType) &&
        headerIncludesToken(vary, 'accept') &&
        body.trimStart().startsWith('---');
      markdownDetail = `status=${response.status} content-type=${contentType || '(missing)'} vary=${vary || '(missing)'} body=${JSON.stringify(body.slice(0, 24))}`;
    } catch (error) {
      markdownDetail = error.message;
    }
    assessAgentCheck(
      markdownOk,
      'agent edge: Accept: text/markdown returns Markdown with Vary: Accept',
      markdownDetail,
      flags.requireAgentEdge,
    );

    const catalogType = catalogHeaders?.get('content-type') ?? '';
    const catalogCors = catalogHeaders?.get('access-control-allow-origin') ?? '';
    assessAgentCheck(
      /^application\/ai-catalog\+json\b/i.test(catalogType) && catalogCors.trim() === '*',
      'agent edge: ai-catalog.json served as application/ai-catalog+json with CORS *',
      `content-type=${catalogType || '(missing)'} access-control-allow-origin=${catalogCors || '(missing)'} (GitHub Pages defaults to application/json)`,
      flags.requireAgentEdge,
    );

    let dnsAidOk = false;
    let dnsAidDetail = '';
    try {
      const response = await fetchWithRetry(
        'https://cloudflare-dns.com/dns-query?name=_index._agents.tooltician.com&type=SVCB&do=1',
        { headers: { Accept: 'application/dns-json' } },
      );
      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }
      dnsAidOk = response.status === 200 && dnsAidHasIndexRecord(data);
      dnsAidDetail = dnsAidOk
        ? 'SVCB _index._agents.tooltician.com present'
        : `SVCB _index._agents.tooltician.com not published (status=${response.status}, DoH status=${data?.Status ?? '?'})`;
    } catch (error) {
      dnsAidDetail = error.message;
    }
    assessAgentCheck(
      dnsAidOk,
      'agent DNS: DNS-AID _index._agents SVCB record present',
      dnsAidDetail,
      flags.requireDnsAid,
    );
  }

  console.log('');
  if (warnings.length > 0) {
    console.log(`WARN: ${warnings.length} operator-dependent agent edge/DNS check(s) pending (use --require-agent-edge --require-dns-aid to enforce).`);
  }
  if (failures.length > 0) {
    console.error(`FAIL: ${failures.length} production check(s) failed.`);
    console.error('PRODUCTION CHECK: FAIL');
    process.exit(1);
  }
  console.log('PRODUCTION CHECK: PASS');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`FAIL: ${error.message}`);
    process.exit(1);
  });
}
