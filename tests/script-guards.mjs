#!/usr/bin/env node
// Guard tests for the build/verification scripts (plan 056).
// Fully offline: network and file writes are injected fakes.
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fetchStats } from '../scripts/fetch-github-stats.js';
import {
  dnsAidHasIndexRecord,
  headerIncludesToken,
  linkHeaderHasRel,
  validateAiCatalog,
  validateSkillsIndex,
  verifyCspStub,
  verifySkillsArtifacts,
} from '../scripts/check-production.mjs';

let passed = 0, failed = 0;
const failures = [];
const assert = (name, condition, detail = '') => {
  if (condition) { console.log(`  ✓  ${name}`); passed++; }
  else { console.log(`  ✗  ${name}${detail ? `\n       → ${detail}` : ''}`); failed++; failures.push(name); }
};

const response = (body) => ({ ok: true, status: 200, statusText: 'OK', json: async () => body });
const offline = async () => { throw new Error('offline'); };

const tempStatsPath = () => {
  const dir = mkdtempSync(join(tmpdir(), 'script-guards-'));
  const path = join(dir, 'github-stats.json');
  writeFileSync(path, '{}', 'utf8');
  return { dir, path };
};

// ── fetch-github-stats guards ───────────────────────────────────────────────

{
  const { dir, path } = tempStatsPath();
  const writes = [];
  await fetchStats({
    fetchImpl: offline,
    writeImpl: (...args) => { writes.push(args); },
    statsFilePath: path,
    repos: ['alpha', 'beta'],
  });
  assert('stats all-fallback: resolves without writing', writes.length === 0, `writes=${writes.length}`);
  rmSync(dir, { recursive: true, force: true });
}

{
  const { dir, path } = tempStatsPath();
  const writes = [];
  await fetchStats({
    fetchImpl: async (url) =>
      url.includes('/repos/cortega26/alpha')
        ? response({ stargazers_count: 7, forks_count: 3 })
        : offline(),
    writeImpl: (...args) => { writes.push(args); },
    statsFilePath: path,
    repos: ['alpha', 'beta'],
  });
  const written = writes.length === 1 ? JSON.parse(writes[0][1]) : null;
  assert('stats partial: writes exactly once', writes.length === 1, `writes=${writes.length}`);
  assert(
    'stats partial: live repo keeps live counts, failed repo falls back to zeros',
    written && written.alpha?.stars === 7 && written.alpha?.forks === 3 &&
      written.beta?.stars === 0 && written.beta?.forks === 0,
    JSON.stringify(written)
  );
  rmSync(dir, { recursive: true, force: true });
}

{
  const { dir, path } = tempStatsPath();
  const writes = [];
  await fetchStats({
    fetchImpl: async (url) =>
      response(url.includes('alpha')
        ? { stargazers_count: 11, forks_count: 4 }
        : { stargazers_count: 2, forks_count: 1 }),
    writeImpl: (...args) => { writes.push(args); },
    statsFilePath: path,
    repos: ['alpha', 'beta'],
  });
  const written = writes.length === 1 ? JSON.parse(writes[0][1]) : null;
  assert(
    'stats success: all live values written',
    written && written.alpha?.stars === 11 && written.alpha?.forks === 4 &&
      written.beta?.stars === 2 && written.beta?.forks === 1,
    JSON.stringify(written)
  );
  rmSync(dir, { recursive: true, force: true });
}

// ── check-production CSP verifier ───────────────────────────────────────────

const stubHtml = '<html><head><script>window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);}</script></head><body></body></html>';
const noStubHtml = '<html><head><script>console.log("no data layer here")</script></head></html>';
const probe = verifyCspStub(stubHtml, []);
const correctHash = probe.computed;

assert(
  'csp: computes a sha256- hash from the inline dataLayer stub',
  typeof correctHash === 'string' && correctHash.startsWith('sha256-'),
  JSON.stringify(probe)
);
assert('csp: correct pin matches', verifyCspStub(stubHtml, [correctHash]).ok === true);
assert(
  'csp: empty pin list fails (no silent skip)',
  verifyCspStub(stubHtml, []).ok === false && verifyCspStub(stubHtml, []).reason.includes('no sha256 tokens'),
  JSON.stringify(verifyCspStub(stubHtml, []))
);
assert(
  'csp: wrong pin fails',
  verifyCspStub(stubHtml, ['sha256-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=']).ok === false
);
assert(
  'csp: missing stub fails with no computed hash',
  verifyCspStub(noStubHtml, [correctHash]).ok === false && verifyCspStub(noStubHtml, [correctHash]).computed === null
);

// ── Cloudflare route-policy scope ───────────────────────────────────────────

const cloudflareRules = readFileSync(join(process.cwd(), 'scripts/cloudflare-csp-rules.sh'), 'utf8');
function declaredPaths(name) {
  return cloudflareRules.match(new RegExp(`^${name}=\\(([^)]*)\\)$`, 'm'))?.[1];
}
assert(
  'cloudflare: Google Analytics hosts are checked only on site routes',
  declaredPaths('GA4_PATHS') === '/ /en/ /es/'
);
assert(
  'cloudflare: Insights checks retain chile-hub scope',
  declaredPaths('INSIGHTS_PATHS') === '/ /en/ /es/ /chile-hub/'
);
assert(
  'cloudflare: Ads hosts remain denied across all checked paths',
  declaredPaths('ADS_DENY_PATHS') === '/ /en/ /es/ /chile-hub/ /polla/'
);
assert(
  'cloudflare: chile-hub explicitly rejects GA4 collection origins',
  cloudflareRules.includes('hub_csp=$(curl -sSI "https://$DOMAIN/chile-hub/"') &&
    cloudflareRules.includes('[[ "$hub_csp" != *"https://$host"* ]]')
);

// ── Agent discovery validators (check-production helpers) ──────────────────

const skillsIndexActual = JSON.parse(readFileSync(join(process.cwd(), 'public/.well-known/agent-skills/index.json'), 'utf8'));
const catalogActual = JSON.parse(readFileSync(join(process.cwd(), 'public/.well-known/ai-catalog.json'), 'utf8'));
assert('agent validators: repository skills index passes', validateSkillsIndex(skillsIndexActual).problems.length === 0, validateSkillsIndex(skillsIndexActual).problems.join('; '));
assert('agent validators: repository AI Catalog passes', validateAiCatalog(catalogActual).problems.length === 0, validateAiCatalog(catalogActual).problems.join('; '));
assert('agent validators: skills index rejects wrong schema', validateSkillsIndex({ ...skillsIndexActual, $schema: 'https://example.com/x.json' }).problems.some((p) => p.includes('$schema')));
assert('agent validators: skills index rejects bad names/digests', (() => {
  const bad = { ...skillsIndexActual, skills: [{ ...skillsIndexActual.skills[0], name: 'Bad_Name', digest: 'sha256:nope' }] };
  const problems = validateSkillsIndex(bad).problems.join('; ');
  return problems.includes('invalid name') && problems.includes('digest');
})());
assert('agent validators: skills index rejects empty list', validateSkillsIndex({ $schema: skillsIndexActual.$schema, skills: [] }).problems.length > 0);

const fakeSkill = '---\nname: demo-skill\ndescription: Demo skill description.\n---\n\n# Demo\n\nInstructions.\n';
const fakeDigest = `sha256:${createHash('sha256').update(fakeSkill).digest('hex')}`;
const fakeIndex = {
  $schema: skillsIndexActual.$schema,
  skills: [{ name: 'demo-skill', type: 'skill-md', description: 'Demo skill description.', url: 'https://tooltician.com/.well-known/agent-skills/demo-skill/SKILL.md', digest: fakeDigest }],
};
const artifactResponse = (body, status = 200) => ({
  status,
  arrayBuffer: async () => (typeof body === 'string' ? Buffer.from(body) : body),
  body: { cancel: async () => {} },
});
{
  const ok = await verifySkillsArtifacts(fakeIndex, async () => artifactResponse(fakeSkill));
  assert('agent artifacts: matching digest/frontmatter passes', ok.problems.length === 0 && ok.checked === 1, ok.problems.join('; '));
  const mismatch = await verifySkillsArtifacts(fakeIndex, async () => artifactResponse(fakeSkill + 'changed'));
  assert('agent artifacts: tampered content fails digest', mismatch.problems.some((p) => p.includes('digest mismatch')));
  const notFound = await verifySkillsArtifacts(fakeIndex, async () => artifactResponse('', 404));
  assert('agent artifacts: 404 fails', notFound.problems.some((p) => p.includes('HTTP 404')));
  const missing = await verifySkillsArtifacts(fakeIndex, async () => { throw new Error('offline'); });
  assert('agent artifacts: fetch errors are reported', missing.problems.some((p) => p.includes('offline')));
}

assert('agent validators: ARD requires exactly one of url/data', (() => {
  const both = structuredClone(catalogActual);
  both.entries[0].data = { hello: 'world' };
  const problems = validateAiCatalog(both).problems.join('; ');
  return problems.includes('exactly one of url or data');
})());
assert('agent validators: ARD rejects malformed urn and query counts', (() => {
  const bad = structuredClone(catalogActual);
  bad.entries[0].identifier = 'urn:air:example.com:whatever';
  bad.entries[0].representativeQueries = ['only one'];
  const problems = validateAiCatalog(bad).problems.join('; ');
  return problems.includes('urn:air') && problems.includes('representativeQueries');
})());
assert('agent validators: ARD rejects duplicate identifiers', (() => {
  const bad = structuredClone(catalogActual);
  bad.entries[1].identifier = bad.entries[0].identifier;
  return validateAiCatalog(bad).problems.some((p) => p.includes('duplicate'));
})());

const linkValue = '</.well-known/ai-catalog.json>; rel="ai-catalog", </llms.txt>; rel="describedby"';
assert('agent headers: Link parser finds ai-catalog', linkHeaderHasRel(linkValue, 'ai-catalog'));
assert('agent headers: Link parser finds registered describedby', linkHeaderHasRel(linkValue, 'describedby'));
assert('agent headers: Link parser rejects absent rel', !linkHeaderHasRel(linkValue, 'service-doc') && !linkHeaderHasRel('', 'ai-catalog'));
assert('agent headers: Link parser accepts unquoted rel', linkHeaderHasRel('</x>; rel=describedby', 'describedby'));
assert('agent headers: Vary token check is case-insensitive', headerIncludesToken('Accept, Accept-Encoding', 'accept') && headerIncludesToken('accept-encoding', 'Accept-Encoding'));
assert('agent headers: Vary token check rejects missing token', !headerIncludesToken('Accept-Encoding', 'accept'));
assert('agent DNS: SVCB/HTTPS with alpn detected', dnsAidHasIndexRecord({ Answer: [{ type: 64, data: '1 tooltician.com. alpn="h2,h3" well-known=ai-catalog.json' }] }) && dnsAidHasIndexRecord({ Answer: [{ type: 65, data: '1 . alpn="h2"' }] }));
assert('agent DNS: missing/NXDOMAIN/TXT-only records not counted', !dnsAidHasIndexRecord({ Status: 3 }) && !dnsAidHasIndexRecord({ Answer: [{ type: 16, data: '"alpn=h2"' }] }) && !dnsAidHasIndexRecord({ Answer: [{ type: 64, data: '1 tooltician.com.' }] }));

// ── Cloudflare agent-readiness operator scripts ─────────────────────────────

const agentEdgeScript = readFileSync(join(process.cwd(), 'scripts/cloudflare-agent-readiness.sh'), 'utf8');
const dnsAidScript = readFileSync(join(process.cwd(), 'scripts/cloudflare-dns-aid.sh'), 'utf8');
const edgeWorkerScript = readFileSync(join(process.cwd(), 'scripts/cloudflare-agent-edge.sh'), 'utf8');
const edgeWorkerSource = readFileSync(join(process.cwd(), 'cloudflare/agent-edge/worker.js'), 'utf8');
const edgeWrangler = readFileSync(join(process.cwd(), 'cloudflare/agent-edge/wrangler.toml'), 'utf8');
assert('agent script: supports dry-run, apply and rollback', agentEdgeScript.includes('--dry-run') && agentEdgeScript.includes('--remove') && agentEdgeScript.includes('case "${1:-}"'));
assert('agent script: rewrites Accept text/markdown trailing-slash paths to index.md',
  agentEdgeScript.includes('lower(http.request.headers[\\"accept\\"][0]) contains \\"text/markdown\\"') &&
    agentEdgeScript.includes('ends_with(http.request.uri.path, \\"/\\")') &&
    agentEdgeScript.includes('concat(http.request.uri.path, "index.md")') &&
    agentEdgeScript.includes('http_request_transform'),
);
assert('agent script: sets Vary and Markdown Content-Type on responses',
  agentEdgeScript.includes('Accept, Accept-Encoding') &&
    agentEdgeScript.includes('text/markdown; charset=utf-8') &&
    agentEdgeScript.includes('http_response_headers_transform'),
);
assert('agent script: advertises ai-catalog + describedby Link header on homepage',
  agentEdgeScript.includes('rel=\\"ai-catalog\\"') &&
    agentEdgeScript.includes('rel=\\"describedby\\"') &&
    agentEdgeScript.includes('</.well-known/ai-catalog.json>') &&
    !agentEdgeScript.includes('/api-catalog'),
);
assert('agent script: serves ARD media type and CORS',
  agentEdgeScript.includes('application/ai-catalog+json; charset=utf-8') &&
    agentEdgeScript.includes('"Access-Control-Allow-Origin"') &&
    agentEdgeScript.includes('value: "*"'),
);
assert('agent script: reads token silently and never echoes it', agentEdgeScript.includes('read -r -s -p') && !agentEdgeScript.includes('set -x') && !/echo[^\n]*\$\{?CF_API_TOKEN/.test(agentEdgeScript) && !/printf[^\n]*\$\{?CF_API_TOKEN/.test(agentEdgeScript));
assert('dns-aid script: publishes only real DNS-AID index and ARD catalog records',
  dnsAidScript.includes('_index._agents.$DOMAIN') &&
    dnsAidScript.includes('_catalog._agents.$DOMAIN') &&
    dnsAidScript.includes('type: "SVCB"') &&
    dnsAidScript.includes('target: "tooltician.com."') &&
    dnsAidScript.includes('alpn=\\"h2,h3\\"') &&
    !dnsAidScript.includes('well-known=ai-catalog.json') &&
    dnsAidScript.includes('url=https://tooltician.com/.well-known/ai-catalog.json') &&
    dnsAidScript.includes('--dry-run') &&
    dnsAidScript.includes('--remove') &&
    !dnsAidScript.includes('name: "_a2a') &&
    !dnsAidScript.includes('name: "_mcp'),
);
assert('dns-aid script: reads token silently and never echoes it', dnsAidScript.includes('read -r -s -p') && !dnsAidScript.includes('set -x') && !/echo[^\n]*\$\{?CF_API_TOKEN/.test(dnsAidScript) && !/printf[^\n]*\$\{?CF_API_TOKEN/.test(dnsAidScript));
assert('agent docs: document both operator scripts, edge flags and truthful limits',
  (() => {
    const doc = readFileSync(join(process.cwd(), 'docs/agent-readiness.md'), 'utf8');
    return doc.includes('cloudflare-agent-readiness.sh') &&
      doc.includes('cloudflare-dns-aid.sh') &&
      doc.includes('cloudflare-agent-edge.sh') &&
      doc.includes('--require-agent-edge') &&
      doc.includes('--require-dns-aid') &&
      doc.includes('include-hidden-files: true') &&
      doc.includes('no public MCP server') &&
      doc.includes('apiCatalog');
  })(),
);

// ── Temporary Workers Routes bridge ─────────────────────────────────────────

assert('edge bridge: script supports dry-run, deploy and rollback', edgeWorkerScript.includes('--dry-run') && edgeWorkerScript.includes('--remove'));
assert('edge bridge: routes cover catalog, homepage and all route prefixes',
  edgeWorkerScript.includes('"tooltician.com/.well-known/ai-catalog.json"') &&
    edgeWorkerScript.includes('"tooltician.com/"') &&
    edgeWorkerScript.includes('"tooltician.com/en/*"') &&
    edgeWorkerScript.includes('"tooltician.com/es/*"') &&
    edgeWorkerScript.includes('"tooltician.com/blog/*"') &&
    edgeWorkerScript.includes('request_limit_fail_open: true'),
);
assert('edge bridge: pinned Wrangler deploy, fail-open, no hardcoded account id',
  edgeWorkerScript.includes('npx --yes wrangler@4.142.0 deploy') &&
    edgeWorkerScript.includes('CLOUDFLARE_ACCOUNT_ID') &&
    /^name = "tooltician-agent-edge"$/m.test(edgeWrangler) &&
    /^main = "worker\.js"$/m.test(edgeWrangler) &&
    /^compatibility_date = "2026-12-22"$/m.test(edgeWrangler) &&
    /^workers_dev = false$/m.test(edgeWrangler) &&
    !/account_id\s*=/.test(edgeWrangler),
);
assert('edge bridge: worker preserves CSP path, exceptions, manual redirects and header contract',
  edgeWorkerSource.includes('ctx.passThroughOnException()') &&
    edgeWorkerSource.includes('redirect: "manual"') &&
    edgeWorkerSource.includes('withVaryAccept') &&
    edgeWorkerSource.includes('LINK_HEADER') &&
    edgeWorkerSource.includes('application/ai-catalog+json; charset=utf-8') &&
    edgeWorkerSource.includes('Accept, Accept-Encoding') &&
    edgeWorkerSource.includes('content-security-policy') === false,
);
assert('edge bridge: scripts never print tokens', !edgeWorkerScript.includes('set -x') && !/echo[^\n]*\$\{?CF_API_TOKEN/.test(edgeWorkerScript));

console.log(`\nResults: ${passed}/${passed + failed} passed`);
if (failed) { console.log('\nFailed:'); failures.forEach((f) => console.log('  • ' + f)); process.exit(1); }
console.log('All checks passed.');
