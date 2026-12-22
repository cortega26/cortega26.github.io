#!/usr/bin/env node
/**
 * Agent discovery read-readiness invariants (robots.txt Content-Signal +
 * Agentmap, Agent Skills Discovery RFC 0.2.0, ARD AI Catalog, WebMCP tools,
 * Markdown twins, hidden-file deployment).
 *
 * Run: node tests/agent-readiness.mjs           (source checks)
 * Run: node tests/agent-readiness.mjs --built   (source + dist checks)
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import {
  buildSkillsIndex,
  parseSkillFrontmatter,
  SCHEMA_URI,
  serializeSkillsIndex,
  SKILL_NAME_RE,
} from '../scripts/sync-agent-skills.mjs';
import { buildTwins, htmlToMarkdown } from '../scripts/build-markdown-twins.mjs';
import { engagementStages } from '../src/data/pricing.ts';
import { routeGroups } from '../src/data/routes.ts';
import edgeWorker, { acceptsMarkdown, withVaryAccept } from '../cloudflare/agent-edge/worker.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BUILT = process.argv.includes('--built');
const DIST = join(ROOT, 'dist');

let passed = 0;
let failed = 0;
const failures = [];

function assert(name, condition, detail = '') {
  if (condition) {
    console.log(`  ✓  ${name}`);
    passed += 1;
  } else {
    console.log(`  ✗  ${name}${detail ? `\n       → ${detail}` : ''}`);
    failed += 1;
    failures.push(name);
  }
}

const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');
const exists = (rel) => existsSync(join(ROOT, rel));
const sha256 = (value) => createHash('sha256').update(value).digest('hex');

const SERVICE_PRICING_KEY = {
  automation: 'automation',
  'recurring-data': 'automation',
  'internal-tools': 'internalTools',
  financial: 'financial',
  web: 'staticSites',
  htw: 'webHygiene',
};

const routePaths = new Set();
for (const group of routeGroups) {
  for (const p of [group.paths.en, group.paths.es, group.paths.xDefault]) {
    if (p) routePaths.add(p);
  }
}

function siteAssetExists(pathname) {
  const normalized = pathname.split('?')[0].split('#')[0];
  if (!normalized.startsWith('/')) return false;
  if (routePaths.has(normalized)) return true;
  if (routePaths.has(normalized.endsWith('/') ? normalized : `${normalized}/`)) return true;
  // Markdown twins are generated at build time beside each route's index.html.
  if (normalized.endsWith('/index.md') && routePaths.has(normalized.slice(0, -'index.md'.length))) return true;
  const publicRel = join('public', normalized.replace(/^\/+/, ''));
  return exists(publicRel);
}

// ── robots.txt ──────────────────────────────────────────────────────────────

console.log('\n── robots.txt');
const robots = read('public/robots.txt');
assert(
  'robots.txt declares Content-Signal policy for ai-train, search and ai-input',
  /^Content-Signal:\s*ai-train=(yes|no),\s*search=(yes|no),\s*ai-input=(yes|no)\s*$/m.test(robots),
  robots,
);
assert(
  'robots.txt declares the ARD Agentmap directive',
  /^Agentmap:\s*https:\/\/tooltician\.com\/\.well-known\/ai-catalog\.json\s*$/m.test(robots),
);
assert('robots.txt keeps the XML sitemap directive', /^Sitemap:\s*https:\/\/tooltician\.com\/sitemap-index\.xml\s*$/m.test(robots));

// ── Agent Skills Discovery RFC 0.2.0 ────────────────────────────────────────

console.log('\n── Agent Skills index (RFC 0.2.0)');
const skillsIndexPath = 'public/.well-known/agent-skills/index.json';
assert('agent-skills index.json exists', exists(skillsIndexPath));
const skillsIndexRaw = exists(skillsIndexPath) ? read(skillsIndexPath) : '';
let skillsIndex = null;
try {
  skillsIndex = JSON.parse(skillsIndexRaw);
} catch {
  skillsIndex = null;
}
assert('agent-skills index.json is valid JSON', skillsIndex !== null);
assert('agent-skills $schema is the v0.2.0 URI', skillsIndex?.$schema === SCHEMA_URI, JSON.stringify(skillsIndex?.$schema));
assert('agent-skills index lists skills', Array.isArray(skillsIndex?.skills) && skillsIndex.skills.length >= 3);

const expectedNames = new Set([
  'chilean-coin-identification',
  'tooltician-service-scoping',
  'web-technical-hygiene-audit',
]);
const seenSkills = new Set();
for (const skill of skillsIndex?.skills ?? []) {
  const name = skill.name;
  assert(`skill "${name}" has valid name`, typeof name === 'string' && name.length <= 64 && SKILL_NAME_RE.test(name), name);
  seenSkills.add(name);
  assert(`skill "${name}" uses type skill-md`, skill.type === 'skill-md', String(skill.type));
  assert(
    `skill "${name}" description is bounded`,
    typeof skill.description === 'string' && skill.description.length > 20 && skill.description.length <= 1024,
  );
  assert(
    `skill "${name}" url points at its SKILL.md artifact`,
    skill.url === `https://tooltician.com/.well-known/agent-skills/${name}/SKILL.md`,
    String(skill.url),
  );
  const artifactPath = `public/.well-known/agent-skills/${name}/SKILL.md`;
  assert(`skill "${name}" SKILL.md exists`, exists(artifactPath));
  if (!exists(artifactPath)) continue;
  const raw = readFileSync(join(ROOT, artifactPath));
  const text = raw.toString('utf8');
  assert(
    `skill "${name}" digest matches raw artifact bytes`,
    skill.digest === `sha256:${sha256(raw)}` && /^sha256:[0-9a-f]{64}$/.test(skill.digest ?? ''),
    String(skill.digest),
  );
  let frontmatter = null;
  try {
    frontmatter = parseSkillFrontmatter(text);
  } catch {
    frontmatter = null;
  }
  assert(`skill "${name}" SKILL.md has YAML frontmatter`, frontmatter !== null);
  assert(`skill "${name}" frontmatter name matches index`, frontmatter?.name === name, String(frontmatter?.name));
  assert(
    `skill "${name}" frontmatter description matches index`,
    frontmatter?.description === skill.description,
  );
  const body = text.replace(/^---[\s\S]*?---\s*/, '');
  assert(`skill "${name}" has non-trivial Markdown instructions`, body.trim().length >= 400);
  assert(
    `skill "${name}" contains no placeholder markers`,
    !/\b(TODO|TBD|FIXME|lorem ipsum)\b/i.test(text),
  );
  // Every absolute tooltician.com link in a skill must be a real public asset or route.
  const badLinks = [];
  for (const match of text.matchAll(/https:\/\/tooltician\.com[^\s|)`"']*/g)) {
    const url = new URL(match[0].replace(/[.,;:]+$/, ''));
    if (!siteAssetExists(url.pathname)) badLinks.push(url.toString());
  }
  assert(`skill "${name}" only links to public Tooltician routes/assets`, badLinks.length === 0, badLinks.join(', '));
}

assert(
  'agent-skills index includes the three published skills',
  [...expectedNames].every((name) => seenSkills.has(name)),
  [...seenSkills].join(', '),
);
assert(
  'agent-skills index is in sync with SKILL.md artifacts (sync-agent-skills --check)',
  serializeSkillsIndex(buildSkillsIndex()) === skillsIndexRaw,
);

// Pricing parity between the service-scoping skill and src/data/pricing.ts
const registry = JSON.parse(read('src/data/service-registry.json'));
const scopingSkill = read('public/.well-known/agent-skills/tooltician-service-scoping/SKILL.md');
for (const service of registry.services) {
  const pricingKey = SERVICE_PRICING_KEY[service.service_id];
  assert(`pricing key mapped for ${service.service_id}`, Boolean(pricingKey));
  assert(
    `${service.service_id} preferred routes appear in service-scoping skill`,
    scopingSkill.includes(service.route_en) && scopingSkill.includes(service.route_es),
  );
  const row = scopingSkill.split('\n').find((line) => line.startsWith(`| ${service.public_name} |`));
  const en = engagementStages('en', pricingKey);
  const es = engagementStages('es', pricingKey);
  assert(
    `${service.service_id} pricing row matches pricing.ts (EN + ES)`,
    Boolean(row) &&
      row.includes(`${en.diagnostic} / ${en.build} / ${en.retainer}`) &&
      row.includes(`${es.diagnostic} / ${es.build} / ${es.retainer}`),
    row ?? 'row not found',
  );
}

// ── ARD AI Catalog ──────────────────────────────────────────────────────────

console.log('\n── ARD AI Catalog (.well-known/ai-catalog.json)');
const catalogPath = 'public/.well-known/ai-catalog.json';
assert('ai-catalog.json exists', exists(catalogPath));
let catalog = null;
try {
  catalog = JSON.parse(read(catalogPath));
} catch {
  catalog = null;
}
assert('ai-catalog.json is valid JSON', catalog !== null);
assert('ai-catalog specVersion is 0.9', catalog?.specVersion === '0.9', String(catalog?.specVersion));
assert(
  'ai-catalog host has displayName and real domain identifier',
  typeof catalog?.host?.displayName === 'string' &&
    catalog.host.displayName.length > 0 &&
    catalog.host.identifier === 'tooltician.com',
);
assert('ai-catalog entries is a non-empty array', Array.isArray(catalog?.entries) && catalog.entries.length >= 4);

const catalogIds = new Set();
const catalogUrls = new Set();
for (const entry of catalog?.entries ?? []) {
  const label = entry.identifier ?? '(missing identifier)';
  const suffix = String(entry.identifier ?? '').replace(/^urn:air:/, '');
  const segments = suffix.split(':');
  assert(
    `${label} is a valid urn:air:tooltician.com identifier`,
    /^urn:air:tooltician\.com:[a-z0-9._/-]+(?::[a-z0-9._/-]+)?$/.test(entry.identifier ?? '') &&
      segments.length >= 2 &&
      segments.length <= 3 &&
      segments.every((segment) => segment.length > 0 && segment === segment.toLowerCase()),
    String(entry.identifier),
  );
  assert(`${label} identifier is unique`, !catalogIds.has(entry.identifier));
  catalogIds.add(entry.identifier);
  assert(
    `${label} has a media type in type`,
    typeof entry.type === 'string' && /^[a-z]+\/[a-z0-9.+-]+(?:;\s*[a-z-]+=[^;]+)?$/i.test(entry.type),
    String(entry.type),
  );
  assert(
    `${label} has exactly one of url or data`,
    Object.hasOwn(entry, 'url') !== Object.hasOwn(entry, 'data'),
  );
  assert(`${label} has a displayName`, typeof entry.displayName === 'string' && entry.displayName.trim().length > 0);
  assert(
    `${label} has 2-5 representativeQueries`,
    Array.isArray(entry.representativeQueries) &&
      entry.representativeQueries.length >= 2 &&
      entry.representativeQueries.length <= 5 &&
      entry.representativeQueries.every((q) => typeof q === 'string' && q.trim().length > 0),
  );
  if (Object.hasOwn(entry, 'url')) {
    let url = null;
    try {
      url = new URL(entry.url);
    } catch {
      url = null;
    }
    assert(`${label} url is absolute HTTPS on tooltician.com`, url?.protocol === 'https:' && url.hostname === 'tooltician.com', String(entry.url));
    assert(`${label} url is unique`, !catalogUrls.has(entry.url));
    catalogUrls.add(entry.url);
    const publicRel = url ? join('public', url.pathname.replace(/^\/+/, '')) : '';
    assert(`${label} url maps to a real public artifact`, Boolean(url) && exists(publicRel), publicRel);
  }
}

assert(
  'ai-catalog lists the Agent Skills index and all indexed SKILL.md files',
  catalog?.entries?.some((entry) => entry.url === 'https://tooltician.com/.well-known/agent-skills/index.json') &&
    [...seenSkills].every((name) =>
      catalog?.entries?.some((entry) => entry.url === `https://tooltician.com/.well-known/agent-skills/${name}/SKILL.md`),
    ),
);
assert(
  'no fabricated API catalog, MCP Server Card or A2A Agent Card is advertised',
  !exists('public/.well-known/api-catalog') &&
    !exists('public/.well-known/agent-card.json') &&
    !exists('public/.well-known/mcp/server-card.json') &&
    !/application\/(?:mcp-server-card|a2a-agent-card)\+json/.test(read(catalogPath)) &&
    !catalog?.entries?.some((entry) => entry.type === 'application/ai-catalog+json'),
);

// ── HTML discovery links and WebMCP script wiring ───────────────────────────

console.log('\n── HTML discovery links + WebMCP wiring');
const rootPage = read('src/pages/index.astro');
const baseLayout = read('src/layouts/BaseLayout.astro');
assert(
  'root page <head> advertises <link rel="ai-catalog">',
  /<link\s+rel="ai-catalog"\s+href="https:\/\/tooltician\.com\/\.well-known\/ai-catalog\.json"\s*\/>/.test(rootPage),
);
assert(
  'BaseLayout advertises <link rel="ai-catalog">',
  /<link\s+rel="ai-catalog"\s+href="https:\/\/tooltician\.com\/\.well-known\/ai-catalog\.json"\s*\/>/.test(baseLayout),
);
assert(
  'root page loads the external WebMCP script',
  /<script\s+is:inline\s+src="\/assets\/js\/webmcp\.js"\s+defer><\/script>/.test(rootPage),
);
assert(
  'BaseLayout loads the external WebMCP script',
  /<script\s+is:inline\s+src="\/assets\/js\/webmcp\.js"\s+defer><\/script>/.test(baseLayout),
);
assert(
  'no page advertises a non-existent api-catalog link',
  !/rel=["']api-catalog["']/.test(rootPage) && !/rel=["']api-catalog["']/.test(baseLayout),
);
assert('WebMCP script exists and makes no network calls', exists('public/assets/js/webmcp.js') && !/\bfetch\s*\(/.test(read('public/assets/js/webmcp.js')));

const deployWorkflow = read('.github/workflows/deploy.yml');
assert(
  'Pages artifact upload keeps hidden files (.well-known, .nojekyll)',
  /include-hidden-files:\s*true/.test(deployWorkflow),
);
assert(
  'deploy workflow runs agent-readiness source + built tests',
  deployWorkflow.includes('node tests/agent-readiness.mjs') &&
    deployWorkflow.includes('node tests/agent-readiness.mjs --built'),
);
assert('deploy workflow comment no longer mentions api-catalog', !/api-catalog/.test(deployWorkflow));

// ── WebMCP runtime behaviour (offline VM harness) ───────────────────────────

console.log('\n── WebMCP tools (offline runtime)');
const webmcpSource = read('public/assets/js/webmcp.js');

function createWebmcpHarness({ manager = 'window.toolManager', lang = 'en', alternates } = {}) {
  const registered = [];
  const assigned = [];
  const storage = new Map();
  const alternateLinks = alternates ?? [
    { hreflang: 'en', href: 'https://tooltician.com/en/services/python-automation/' },
    { hreflang: 'es', href: 'https://tooltician.com/es/servicios/automatizacion-python/' },
    { hreflang: 'x-default', href: 'https://tooltician.com/en/services/python-automation/' },
  ];
  const doc = {
    readyState: 'complete',
    title: 'Python Automation & Data Pipelines | Tooltician',
    documentElement: { lang },
    querySelectorAll(selector) {
      if (selector === 'link[rel="alternate"][hreflang]') {
        return alternateLinks.map((link) => ({ getAttribute: (name) => link[name] ?? null }));
      }
      return [];
    },
    querySelector(selector) {
      if (selector === 'link[rel="canonical"]') {
        return { getAttribute: () => 'https://tooltician.com/en/services/python-automation/' };
      }
      if (selector === 'meta[name="description"]') {
        return { getAttribute: () => 'Scheduled Python automation and data pipelines.' };
      }
      return null;
    },
  };
  const sandbox = {
    console,
    URL,
    AbortController,
    Promise,
    document: doc,
    location: {
      origin: 'https://tooltician.com',
      href: 'https://tooltician.com/en/services/python-automation/',
      assign(url) {
        assigned.push(String(url));
      },
    },
    navigator: {},
    localStorage: {
      setItem(key, value) {
        storage.set(key, String(value));
      },
      getItem(key) {
        return storage.has(key) ? storage.get(key) : null;
      },
    },
  };
  sandbox.window = sandbox;

  if (manager === 'window.toolManager') {
    sandbox.toolManager = {
      registerTool(tool, options) {
        registered.push({ tool, options });
        return Promise.resolve();
      },
    };
  } else if (manager === 'document.modelContext') {
    doc.modelContext = {
      registerTool(tool) {
        registered.push({ tool });
        return Promise.resolve();
      },
    };
  } else if (manager === 'navigator.modelContext.legacy') {
    sandbox.navigator.modelContext = {
      provideContext(payload) {
        registered.push({ payload });
        return Promise.resolve();
      },
    };
  }

  vm.createContext(sandbox);
  vm.runInContext(webmcpSource, sandbox, { filename: 'public/assets/js/webmcp.js' });
  return { registered, assigned, storage, sandbox };
}

function verifyToolSet(tools, label, { flat = false } = {}) {
  assert(`${label}: registers 5 tools on page load`, tools.length === 5, `got ${tools.length}`);
  const names = tools.map((tool) => tool.name).sort();
  assert(
    `${label}: exposed tool names cover discovery, navigation and context`,
    JSON.stringify(names) ===
      JSON.stringify(['find_service', 'get_page_context', 'list_services', 'open_service', 'switch_language']),
    names.join(', '),
  );
  for (const tool of tools) {
    assert(`${label}: ${tool.name} has a description`, typeof (flat ? tool.description : tool.naturalLanguageProperties?.description) === 'string' &&
      (flat ? tool.description : tool.naturalLanguageProperties.description).length > 20);
    const schema = flat ? tool.inputSchema : tool.naturalLanguageProperties?.inputSchema;
    assert(`${label}: ${tool.name} has an object inputSchema`, schema?.type === 'object' && typeof schema.properties === 'object');
    assert(`${label}: ${tool.name} has an execute callback`, typeof tool.execute === 'function');
    if (!flat) {
      assert(
        `${label}: ${tool.name} has title and outputSchema in naturalLanguageProperties`,
        typeof tool.naturalLanguageProperties?.title === 'string' &&
          tool.naturalLanguageProperties?.outputSchema?.type === 'object',
      );
    }
  }
}

{
  const harness = createWebmcpHarness({ manager: 'window.toolManager' });
  assert(
    'window.toolManager.registerTool receives an AbortSignal option',
    harness.registered.length === 5 && harness.registered.every(({ options }) => options?.signal instanceof AbortSignal),
  );
  const tools = Object.fromEntries(harness.registered.map(({ tool }) => [tool.name, tool]));
  verifyToolSet(Object.values(tools), 'window.toolManager');
  const en = await tools.list_services.execute({ language: 'en' });
  const es = await tools.list_services.execute({ language: 'es' });
  assert('list_services returns all six registry services in EN and ES', en.services.length === 6 && es.services.length === 6);
  for (const service of registry.services) {
    const pricingKey = SERVICE_PRICING_KEY[service.service_id];
    const enService = en.services.find((item) => item.id === service.service_id);
    const esService = es.services.find((item) => item.id === service.service_id);
    const expectedEn = engagementStages('en', pricingKey);
    const expectedEs = engagementStages('es', pricingKey);
    assert(
      `list_services EN matches registry + pricing for ${service.service_id}`,
      enService?.name === service.public_name &&
        enService?.path === service.route_en &&
        enService?.url === `https://tooltician.com${service.route_en}` &&
        JSON.stringify(enService?.pricing) === JSON.stringify(expectedEn),
      JSON.stringify(enService),
    );
    assert(
      `list_services ES matches registry + pricing for ${service.service_id}`,
      esService?.name === service.public_name_es &&
        esService?.path === service.route_es &&
        esService?.url === `https://tooltician.com${service.route_es}` &&
        JSON.stringify(esService?.pricing) === JSON.stringify(expectedEs),
      JSON.stringify(esService),
    );
  }
  const reconcile = await tools.find_service.execute({ need: 'reconcile bank ledger and build audit trails', language: 'en' });
  assert('find_service ranks Financial & Audit Systems first for reconciliation', reconcile.matches[0]?.id === 'financial', JSON.stringify(reconcile.matches[0]));
  const security = await tools.find_service.execute({ need: 'fix SPF DKIM DMARC and security headers' });
  assert('find_service ranks Web Technical Hygiene first for email/header hygiene', security.matches[0]?.id === 'htw');
  const feeds = await tools.find_service.execute({ need: 'monitor public data feeds with alerts' });
  assert('find_service ranks Recurring Data Collection first for monitored feeds', feeds.matches[0]?.id === 'recurring-data');
  const context = await tools.get_page_context.execute();
  assert(
    'get_page_context returns page metadata, language, canonical, alternates and contact paths',
    context.title.includes('Tooltician') &&
      context.language === 'en' &&
      context.canonical === 'https://tooltician.com/en/services/python-automation/' &&
      context.alternates.length === 3 &&
      context.contactEmail === 'carlos@tooltician.com' &&
      context.bookingUrl === 'https://calendly.com/ciortega26',
    JSON.stringify(context),
  );
  const opened = await tools.open_service.execute({ service: 'htw', language: 'es' });
  assert(
    'open_service navigates to the ES hygiene route and stores the language preference',
    opened.url === 'https://tooltician.com/es/servicios/higiene-tecnica-web/' &&
      harness.assigned[0] === 'https://tooltician.com/es/servicios/higiene-tecnica-web/' &&
      harness.storage.get('tooltician-language') === 'es',
    JSON.stringify(opened),
  );
  let invalid = false;
  try {
    await tools.open_service.execute({ service: 'nonexistent' });
  } catch {
    invalid = true;
  }
  assert('open_service rejects unknown service ids', invalid);

  let switched = null;
  const switchTools = createWebmcpHarness({
    manager: 'document.modelContext',
    lang: 'es-CL',
    alternates: [
      { hreflang: 'en', href: '/en/work/chile-hub/' },
      { hreflang: 'es', href: '/es/trabajo/chile-hub/' },
    ],
  });
  const flatGets = switchTools.registered.map(({ tool }) => tool);
  verifyToolSet(flatGets, 'document.modelContext', { flat: true });
  const switchTool = flatGets.find((tool) => tool.name === 'switch_language');
  switched = await switchTool.execute({ language: 'en' });
  assert(
    'switch_language resolves relative hreflang alternate, navigates and stores preference',
    switched.url === 'https://tooltician.com/en/work/chile-hub/' &&
      switchTools.assigned[0] === 'https://tooltician.com/en/work/chile-hub/' &&
      switchTools.storage.get('tooltician-language') === 'en',
    JSON.stringify(switched),
  );
  const esContext = await flatGets.find((tool) => tool.name === 'get_page_context').execute();
  assert('get_page_context derives language from <html lang="es-CL">', esContext.language === 'es', esContext.language);
}

{
  const legacy = createWebmcpHarness({ manager: 'navigator.modelContext.legacy' });
  assert(
    'legacy navigator.modelContext.provideContext receives the tool list',
    legacy.registered.length === 1 &&
      Array.isArray(legacy.registered[0].payload?.tools) &&
      legacy.registered[0].payload.tools.length === 5,
  );
}

// ── Cloudflare edge Worker bridge (offline runtime) ─────────────────────────

console.log('\n── Edge worker bridge (offline runtime)');
const workerSource = read('cloudflare/agent-edge/worker.js');
const wranglerConfig = read('cloudflare/agent-edge/wrangler.toml');
assert('edge worker: preserves exceptions with passThroughOnException', workerSource.includes('ctx.passThroughOnException()'));
assert(
  'edge worker: pinned Wrangler config, workers.dev disabled, no account id/secret',
  /^name = "tooltician-agent-edge"$/m.test(wranglerConfig) &&
    /^main = "worker\.js"$/m.test(wranglerConfig) &&
    /^compatibility_date = "2026-12-22"$/m.test(wranglerConfig) &&
    /^workers_dev = false$/m.test(wranglerConfig) &&
    !/account_id|token|secret/i.test(wranglerConfig),
);
assert(
  'edge worker: uses manual redirects, host guard and no global_fetch flag',
  workerSource.includes('redirect: "manual"') &&
    workerSource.includes('SITE_HOST = "tooltician.com"') &&
    !workerSource.includes('global_fetch_strictly_public'),
);

assert('acceptsMarkdown handles q-values and case', acceptsMarkdown('text/markdown') &&
  acceptsMarkdown('TEXT/MARKDOWN; q=0.4') &&
  !acceptsMarkdown('text/markdown;q=0') &&
  !acceptsMarkdown('text/html, text/markdown;q=0') &&
  !acceptsMarkdown('text/html') &&
  !acceptsMarkdown(''));
{
  const headers = new Headers({ vary: 'Accept-Encoding' });
  withVaryAccept(headers);
  assert('withVaryAccept preserves Accept-Encoding and adds Accept once', headers.get('vary') === 'Accept, Accept-Encoding');
  const existing = new Headers({ vary: 'Accept, Accept-Encoding' });
  withVaryAccept(existing);
  assert('withVaryAccept does not duplicate existing tokens', existing.get('vary') === 'Accept, Accept-Encoding');
}

const originalFetch = globalThis.fetch;
function originResponse(url) {
  if (url.endsWith('/missing/index.md')) {
    return new Response('missing', { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } });
  }
  if (url.endsWith('/redirect/')) {
    return new Response(null, { status: 301, headers: { location: 'https://tooltician.com/en/' } });
  }
  if (url.endsWith('/index.md') || /\.md(?:\?|$)/.test(url)) {
    return new Response('---\ntitle: Demo\n---\n\n# Demo\n', {
      status: 200,
      headers: { 'content-type': 'text/markdown; charset=utf-8', vary: 'Accept-Encoding' },
    });
  }
  if (url.includes('/.well-known/ai-catalog.json')) {
    return new Response('{"specVersion":"0.9"}', {
      status: 200,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'access-control-allow-origin': '*',
        'content-security-policy': "default-src 'self'",
      },
    });
  }
  return new Response('<!DOCTYPE html><html>ok</html>', {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      vary: 'Accept-Encoding',
      'content-security-policy': "default-src 'self'",
      'permissions-policy': 'camera=()',
    },
  });
}
async function runEdge(request, { context = true } = {}) {
  const calls = [];
  let passThroughCalled = false;
  globalThis.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    calls.push({ url, init });
    return originResponse(url);
  };
  try {
    const ctx = context ? { passThroughOnException() { passThroughCalled = true; } } : undefined;
    const response = await edgeWorker.fetch(request, {}, ctx);
    const body = await response.text();
    return { response, body, calls, passThroughCalled };
  } finally {
    globalThis.fetch = originalFetch;
  }
}

{
  const html = await runEdge(new Request('https://tooltician.com/', { headers: { accept: 'text/html' } }));
  assert(
    'edge worker: root HTML keeps body/CSP and adds Link + Vary Accept',
    html.response.status === 200 &&
      html.body.includes('<html>') &&
      html.response.headers.get('content-security-policy') === "default-src 'self'" &&
      html.response.headers.get('link') === '</.well-known/ai-catalog.json>; rel="ai-catalog", </llms.txt>; rel="describedby"' &&
      html.response.headers.get('vary') === 'Accept, Accept-Encoding' &&
      html.passThroughCalled &&
      html.calls.length === 1 &&
      html.calls[0].url === 'https://tooltician.com/' &&
      html.calls[0].init?.redirect === 'manual',
    JSON.stringify({ headers: Object.fromEntries(html.response.headers), calls: html.calls }),
  );

  const markdown = await runEdge(new Request('https://tooltician.com/', { headers: { accept: 'text/markdown' } }));
  assert(
    'edge worker: root Markdown fetches /index.md with markdown headers',
    markdown.calls.length === 1 &&
      markdown.calls[0].url === 'https://tooltician.com/index.md' &&
      markdown.response.headers.get('content-type') === 'text/markdown; charset=utf-8' &&
      markdown.response.headers.get('vary') === 'Accept, Accept-Encoding' &&
      markdown.body.startsWith('---\n'),
    JSON.stringify({ calls: markdown.calls, ct: markdown.response.headers.get('content-type') }),
  );

  const enMarkdown = await runEdge(new Request('https://tooltician.com/en/?utm=x', { headers: { accept: 'text/markdown' } }));
  assert(
    'edge worker: /en/ Markdown preserves query and maps to /en/index.md',
    enMarkdown.calls[0].url === 'https://tooltician.com/en/index.md?utm=x' &&
      enMarkdown.response.headers.get('content-type') === 'text/markdown; charset=utf-8',
    JSON.stringify(enMarkdown.calls),
  );

  const qZero = await runEdge(new Request('https://tooltician.com/', { headers: { accept: 'text/markdown;q=0' } }));
  assert(
    'edge worker: text/markdown;q=0 keeps HTML negotiation',
    qZero.calls[0].url === 'https://tooltician.com/' &&
      qZero.response.headers.get('content-type') === 'text/html; charset=utf-8' &&
      qZero.response.headers.get('link') !== null,
  );

  const fallback = await runEdge(new Request('https://tooltician.com/missing/', { headers: { accept: 'text/markdown' } }));
  assert(
    'edge worker: missing Markdown twin falls back to HTML',
    fallback.calls.map((call) => call.url).join('|') === 'https://tooltician.com/missing/index.md|https://tooltician.com/missing/' &&
      fallback.response.headers.get('content-type') === 'text/html; charset=utf-8' &&
      fallback.body.includes('<html>'),
    JSON.stringify(fallback.calls),
  );

  const catalog = await runEdge(new Request('https://tooltician.com/.well-known/ai-catalog.json'));
  assert(
    'edge worker: ai-catalog gets ARD media type + CORS and keeps CSP',
    catalog.response.headers.get('content-type') === 'application/ai-catalog+json; charset=utf-8' &&
      catalog.response.headers.get('access-control-allow-origin') === '*' &&
      catalog.response.headers.get('content-security-policy') === "default-src 'self'" &&
      catalog.body.includes('specVersion'),
  );

  const post = await runEdge(new Request('https://tooltician.com/', { method: 'POST', headers: { accept: 'text/markdown' } }));
  assert(
    'edge worker: non-GET/HEAD requests pass through untouched',
    post.calls[0].url === 'https://tooltician.com/' &&
      post.response.headers.get('link') === null &&
      post.response.headers.get('vary') === 'Accept-Encoding',
  );

  const asset = await runEdge(new Request('https://tooltician.com/assets/app.js', { headers: { accept: 'text/markdown' } }));
  assert(
    'edge worker: non-page paths pass through untouched',
    asset.calls[0].url === 'https://tooltician.com/assets/app.js' &&
      asset.response.headers.get('content-type') === 'text/html; charset=utf-8' &&
      asset.response.headers.get('vary') === 'Accept-Encoding',
  );

  const redirect = await runEdge(new Request('https://tooltician.com/redirect/'));
  assert(
    'edge worker: redirects are preserved untouched',
    redirect.response.status === 301 &&
      redirect.response.headers.get('location') === 'https://tooltician.com/en/' &&
      redirect.response.headers.get('vary') === null &&
      redirect.response.headers.get('link') === null,
  );

  const otherHost = await runEdge(new Request('https://www.tooltician.com/', { headers: { accept: 'text/markdown' } }));
  assert(
    'edge worker: non-canonical hosts pass through untouched',
    otherHost.calls[0].url === 'https://www.tooltician.com/' &&
      otherHost.response.headers.get('link') === null &&
      otherHost.response.headers.get('vary') === 'Accept-Encoding',
  );
}

// ── Built output checks ─────────────────────────────────────────────────────

if (BUILT) {
  console.log('\n── Built output: assets, links, webmcp.js');
  assert('dist exists', exists('dist'));
  assert('dist/.well-known/security.txt is deployed', readFileSync(join(DIST, '.well-known/security.txt'), 'utf8').includes('Contact:'));
  assert('dist/.well-known/agent-skills/index.json matches source', readFileSync(join(DIST, '.well-known/agent-skills/index.json'), 'utf8') === skillsIndexRaw);
  assert('dist/.well-known/ai-catalog.json matches source', readFileSync(join(DIST, '.well-known/ai-catalog.json'), 'utf8') === read(catalogPath));
  for (const name of expectedNames) {
    assert(
      `dist/.well-known/agent-skills/${name}/SKILL.md matches source`,
      readFileSync(join(DIST, '.well-known/agent-skills', name, 'SKILL.md'), 'utf8') ===
        read(`public/.well-known/agent-skills/${name}/SKILL.md`),
    );
  }
  const distRobots = readFileSync(join(DIST, 'robots.txt'), 'utf8');
  assert('dist/robots.txt carries Content-Signal + Agentmap', distRobots === robots);
  assert('dist/assets/js/webmcp.js exists', exists('dist/assets/js/webmcp.js'));

  const builtHtmlFiles = [];
  function collectIndexHtml(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) collectIndexHtml(full);
      else if (entry.name === 'index.html') builtHtmlFiles.push(full);
    }
  }
  collectIndexHtml(DIST);
  let apiCatalogLinks = 0;
  let indexablePages = 0;
  let missingCatalogLinks = 0;
  let missingWebmcp = 0;
  for (const file of builtHtmlFiles) {
    const html = readFileSync(file, 'utf8');
    if (/rel=["']api-catalog["']/.test(html)) apiCatalogLinks += 1;
    const rel = relative(DIST, file).replace(/\\/g, '/');
    const routePath = rel === 'index.html' ? '/' : `/${rel.slice(0, -'index.html'.length)}`;
    if (!routePaths.has(routePath)) continue; // noindex prototypes/reports stay outside discovery ads
    indexablePages += 1;
    if (!/rel="ai-catalog"\s+href="https:\/\/tooltician\.com\/\.well-known\/ai-catalog\.json"/.test(html)) missingCatalogLinks += 1;
    if (!/<script[^>]+src="\/assets\/js\/webmcp\.js"/.test(html)) missingWebmcp += 1;
  }
  assert('no built page advertises a non-existent api-catalog link', apiCatalogLinks === 0, `${apiCatalogLinks} pages`);
  assert('indexable built pages were found in the route registry', indexablePages > 250, `${indexablePages} pages`);
  assert('every indexable built page links rel="ai-catalog" in <head>', missingCatalogLinks === 0, `${missingCatalogLinks} pages`);
  assert('every indexable built page loads /assets/js/webmcp.js', missingWebmcp === 0, `${missingWebmcp} pages`);

  console.log('\n── Built output: Markdown twins');
  const twins = buildTwins({ distDir: DIST, check: true });
  assert('every built index.html has an up-to-date sibling index.md', twins.stale.length === 0, twins.stale.slice(0, 5).join(', '));
  assert('Markdown twins cover all built pages', twins.count === builtHtmlFiles.length && twins.count > 250, `${twins.count} vs ${builtHtmlFiles.length}`);

  let twinProblems = 0;
  const problemDetails = [];
  let checkedTwins = 0;
  for (const htmlPath of builtHtmlFiles) {
    const mdPath = join(htmlPath, '..', 'index.md');
    if (!existsSync(mdPath)) {
      twinProblems += 1;
      problemDetails.push(`${relative(DIST, mdPath)} missing`);
      continue;
    }
    checkedTwins += 1;
    const md = readFileSync(mdPath, 'utf8');
    const html = readFileSync(htmlPath, 'utf8');
    const brief = relative(DIST, mdPath);
    const issues = [];
    const frontmatter = /^---\n([\s\S]*?)\n---\n\n/.exec(md);
    if (!frontmatter) issues.push('missing frontmatter');
    if (!/\n# /.test(md)) issues.push('missing H1');
    if (md.trim().length < 200) issues.push('too short');
    if (/<\/?(?:script|style|select|option|textarea|iframe|svg)\b/i.test(md)) issues.push('raw control/script markup');
    if (/data-astro-cid/.test(md)) issues.push('Astro scoped attribute leaked');
    if (!md.endsWith('\n')) issues.push('no trailing newline');
    if (frontmatter) {
      const canonicalInHtml = /<link\s+rel="canonical"\s+href="([^"]+)"/.exec(html)?.[1]?.split('&#38;')[0];
      const canonicalInMd = /^canonical: "([^"]+)"$/m.exec(frontmatter[1])?.[1];
      if (canonicalInHtml && canonicalInMd !== canonicalInHtml) issues.push(`canonical mismatch (${canonicalInMd} vs ${canonicalInHtml})`);
      const langInHtml = /<html[^>]*\blang="([^"]+)"/.exec(html)?.[1];
      const langInMd = /^lang: "([^"]+)"$/m.exec(frontmatter[1])?.[1];
      if (langInHtml && langInMd !== langInHtml) issues.push(`lang mismatch (${langInMd} vs ${langInHtml})`);
    }
    // Fenced code blocks must open and close.
    let openFence = null;
    for (const line of md.split('\n')) {
      const fence = /^(`{3,}|~{3,})/.exec(line)?.[1];
      if (!fence) continue;
      if (!openFence) openFence = fence;
      else if (line.trim() === openFence) openFence = null;
    }
    if (openFence) issues.push('unclosed code fence');
    if (issues.length > 0) {
      twinProblems += 1;
      if (problemDetails.length < 15) problemDetails.push(`${brief}: ${issues.join('; ')}`);
    }
  }
  assert('all built Markdown twins are structurally valid', twinProblems === 0, problemDetails.join(' | '));
  assert('checked all built Markdown twins', checkedTwins === builtHtmlFiles.length, `${checkedTwins}/${builtHtmlFiles.length}`);

  const rootMd = readFileSync(join(DIST, 'index.md'), 'utf8');
  assert(
    'root Markdown twin has bilingual hero, proof and language links',
    rootMd.includes('# Reliable operational systems. Sistemas operativos confiables.') &&
      rootMd.includes('## Public proof / Evidencia pública') &&
      rootMd.includes('](/en/)') &&
      rootMd.includes('](/es/)'),
  );
  assert(
    'root Markdown twin omits site chrome and controls',
    !rootMd.includes('Skip to main content') && !rootMd.includes('Volver arriba'),
  );
  const serviceMd = readFileSync(join(DIST, 'en/services/python-automation/index.md'), 'utf8');
  assert(
    'service Markdown twin includes H1, stage pricing and comparison table',
    serviceMd.includes('# Python automation that keeps running after you stop watching it') &&
      serviceMd.includes('$290') &&
      serviceMd.includes('$1,500') &&
      serviceMd.includes('$290/mo') &&
      /\n\| .* \|\n\| --- /.test(serviceMd),
  );
  const guideMd = readFileSync(join(DIST, 'es/guias/de-excel-a-python-conciliaciones/index.md'), 'utf8');
  assert(
    'Spanish guide Markdown twin includes frontmatter, content and links',
    guideMd.includes('title: "De Excel a Python en conciliaciones | Tooltician"') &&
      guideMd.includes('# Cuándo dejar de usar Excel para conciliaciones y reportes') &&
      guideMd.includes('\n| ') &&
      guideMd.includes('](/es/') &&
      guideMd.includes('](/es/servicios/automatizacion-python/'),
  );
  const coinMd = readFileSync(join(DIST, 'es/numismatica/50-pesos/2007/index.md'), 'utf8');
  assert(
    'numismatica year Markdown twin preserves denomination, values and grade terms',
    coinMd.includes('# $50 de 2007: acuñación y valor referencial') &&
      coinMd.includes('≈ $590') &&
      coinMd.includes('[UNC](/es/numismatica/glosario/#unc)') &&
      coinMd.includes('| Variante / tipo |'),
  );
  const numismaticaHubMd = readFileSync(join(DIST, 'es/numismatica/index.md'), 'utf8');
  assert(
    'numismatica Markdown twins do not dump select options',
    !coinMd.includes('<option') &&
      !coinMd.includes('<select') &&
      !numismaticaHubMd.includes('<option') &&
      !numismaticaHubMd.includes('<select') &&
      !numismaticaHubMd.includes('\nTodas\n'),
  );
  const blogIndexMd = readFileSync(join(DIST, 'en/blog/index.md'), 'utf8');
  assert(
    'blog index Markdown twin keeps post headings and links',
    blogIndexMd.includes('## Python to Rust: We Measured AI Publicist Before Migrating') &&
      blogIndexMd.includes('[Read more](/en/blog/python-a-rust-ai-publicist/)'),
  );
  const caseMd = readFileSync(join(DIST, 'en/work/chile-hub/index.md'), 'utf8');
  assert(
    'case-study Markdown twin keeps reproduction code fence and ADR links',
    caseMd.includes('```') &&
      caseMd.includes('raw = "01101"') &&
      caseMd.includes('https://github.com/cortega26/chile-hub/blob/main/docs/adr/ADR-002-codigos-cut-varchar-fijo.md'),
  );

  // Direct conversion contract used by Cloudflare URL Rewrite and tests.
  const converted = htmlToMarkdown('<html lang="en"><head><title>T</title><meta name="description" content="D"></head><body><main><h1>Hi</h1><p>Hello <a href="/x/">world</a>.</p></main></body></html>');
  assert(
    'htmlToMarkdown exposes a deterministic frontmatter + body contract',
    converted.markdown.startsWith('---\ntitle: "T"\ndescription: "D"\nlang: "en"\n---\n\n# Hi\n\nHello [world](/x/).\n'),
    JSON.stringify(converted.markdown),
  );
}

console.log(`\nResults: ${passed}/${passed + failed} passed`);
if (failed) {
  console.log('\nFailed:');
  failures.forEach((name) => console.log(`  • ${name}`));
  process.exit(1);
}
console.log('All agent readiness checks passed.');
