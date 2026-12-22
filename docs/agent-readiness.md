# Agent Readiness & Discovery (`tooltician.com`)

This document describes the real agent-discovery assets published by the static
Astro site, the Cloudflare edge rules required to serve them correctly, and the
optional DNS-AID records. It complements
[`cloudflare-security-headers.md`](cloudflare-security-headers.md) (CSP and
security headers).

No MCP Server Card, A2A Agent Card, OAuth/Auth.md metadata, API Catalog, or
search endpoint is published: Tooltician has no public MCP server, A2A agent,
protected API, or site search to describe. Those checks stay honestly
unfulfilled instead of being faked.

## Published assets

| Capability | Source / URL | Notes |
| --- | --- | --- |
| Content Signals + ARD Agentmap | `public/robots.txt` | `Content-Signal: ai-train=no, search=yes, ai-input=yes` under `User-agent: *`; `Agentmap: https://tooltician.com/.well-known/ai-catalog.json` |
| Agent Skills Discovery RFC 0.2.0 | `/.well-known/agent-skills/index.json` + `/.well-known/agent-skills/<name>/SKILL.md` | Generated/checked by `scripts/sync-agent-skills.mjs`; raw-byte SHA-256 digests |
| ARD / AI Catalog 0.9 | `/.well-known/ai-catalog.json` | Syntax: `specVersion`, host, `urn:air:tooltician.com:*` entries; only real artifacts |
| HTML discovery | `<link rel="ai-catalog" href="https://tooltician.com/.well-known/ai-catalog.json">` on every indexable page (`src/layouts/BaseLayout.astro`, root `src/pages/index.astro`) | Prototype/noindex pages keep their standalone shells |
| WebMCP | `/assets/js/webmcp.js` loaded on every indexable page | Feature-detects `window.toolManager` → `document.modelContext` → legacy `navigator.modelContext.provideContext` |
| Markdown negotiation | Render-time twins `index.md` beside each built `index.html` | Direct `.md` files work immediately; `Accept: text/markdown` negotiation needs the Cloudflare rules below |
| Hidden files on GitHub Pages | `.github/workflows/deploy.yml` (`include-hidden-files: true`) | Keeps `.well-known/*` and `.nojekyll` in the Pages artifact |

### Content Signals policy decision

`Content-Signal: ai-train=no, search=yes, ai-input=yes` was chosen so search
engines and RAG/agent input may use public pages while model training is not
opted into. Change `ai-train` to `yes` in `public/robots.txt` (and the guarded
expectation, if tightened) if Tooltician later opts into training; this is a
policy decision, not a technical limitation. The directive only declares a
preference and does not block crawlers.

### Agent Skills

Three skills are published, each a single `SKILL.md` (`type: "skill-md"`):

- `tooltician-service-scoping` — map an operational need to the six published
  services, with EN/ES URLs and stage-labeled prices copied from
  `src/data/pricing.ts` (tests enforce parity).
- `web-technical-hygiene-audit` — non-intrusive public web/DNS/email/auth
  hygiene audit checklist and findings template.
- `chilean-coin-identification` — how to identify modern Chilean coins using the
  free Spanish-language catalog, with truthful limitations about referential
  values and mintage sources.

Edit a skill or add a new directory under
`public/.well-known/agent-skills/<name>/SKILL.md`, then run:

```bash
node scripts/sync-agent-skills.mjs          # regenerate index.json (digests + frontmatter descriptions)
node scripts/sync-agent-skills.mjs --check  # verify index.json is current
node tests/agent-readiness.mjs              # validates schema, frontmatter, digests and links
```

`npm run build` runs `sync-agent-skills.mjs` before Astro, so deployed digests
cannot drift from the raw files. The index is served as JSON; each `SKILL.md`
is served as `text/markdown; charset=utf-8` by GitHub Pages (verified live for
existing `.md` assets).

### ARD AI Catalog

`public/.well-known/ai-catalog.json` contains only entries that actually exist:

- `urn:air:tooltician.com:agent-skills:index` (`application/agent-skills+json`)
- one `application/agent-skills+md` entry per published skill
- `urn:air:tooltician.com:llms-txt` and `urn:air:tooltician.com:llms-full-txt`
  (`text/plain`)

Each entry has an identifier, media type, display name, exactly one `url`,
and 2–5 representative queries. There are no `mcp`, `a2a`, `api-catalog`, or
nested catalog entries. GitHub Pages serves `.json` as
`application/json; charset=utf-8`, so the Cloudflare response rule below sets
`Content-Type: application/ai-catalog+json; charset=utf-8` and keeps
`Access-Control-Allow-Origin: *`.

### WebMCP tools

`public/assets/js/webmcp.js` registers five local, no-network tools on page
load:

| Tool | Purpose |
| --- | --- |
| `list_services` | Six services, EN/ES URLs, stage-labeled prices from `pricing.ts` |
| `find_service` | Keyword ranking of services for a described need |
| `open_service` | Navigate to a service page in EN/ES and remember the language |
| `switch_language` | Follow the page's `hreflang` alternate and remember the choice |
| `get_page_context` | Canonical URL, language, alternates, title, description, contact paths |

The script supports the current `window.toolManager.registerTool(tool,
{ signal })` shape with `naturalLanguageProperties` (title, description,
`inputSchema`, `outputSchema`), the flat
`document.modelContext.registerTool({ name, title, description, inputSchema,
execute })` shape current Chrome expects, and the legacy
`navigator.modelContext.provideContext({ tools })` shape. It makes no network
requests and does not mutate the page until an agent executes a tool. It is
loaded as an external same-origin script, which the existing CSP
`script-src 'self'` already allows; no inline script hash was added.

### Markdown twins

`scripts/build-markdown-twins.mjs` converts every built `index.html` (main
content only, YAML frontmatter) into a sibling `index.md`:

- `https://tooltician.com/` ↔ `/index.md`
- `https://tooltician.com/en/services/python-automation/` ↔
  `/en/services/python-automation/index.md`
- `https://tooltician.com/es/numismatica/50-pesos/2007/` ↔
  `/es/numismatica/50-pesos/2007/index.md`

`npm run build` runs the generator after `astro build`. `--check` verifies the
twins are current; `tests/agent-readiness.mjs --built` also checks
completeness, frontmatter, headings, canonical/lang parity, code fences, and
representative page content. GitHub Pages serves `.md` files directly with
`Content-Type: text/markdown; charset=utf-8` (verified live on existing `.md`
assets). The twins contain no client scripts, form controls, or site chrome.

## Cloudflare edge rules (required for `Accept: text/markdown` and headers)

GitHub Pages cannot add response headers or perform content negotiation. On
the current Free zone, use **URL Rewrite** plus **Response Header Transform**
rules. Native Cloudflare **Markdown for Agents** is a Pro+ feature; if the zone
is later upgraded, enabling it can replace these rules, but it is not required
for this setup.

The operator script `scripts/cloudflare-agent-readiness.sh` applies exactly
these rules, is idempotent (POST new rule, DELETE previous rule with the same
description), and never prints the token:

- **Token permissions:** `Zone > Zone > Read` and
  `Zone > Transform Rules > Edit`, restricted to `tooltician.com`. The script
  accepts user or account-owned tokens (it falls back to zone lookup when
  `/user/tokens/verify` does not apply to account tokens).
- **Dry run / rollback:** `--dry-run` prints the JSON payloads without calling
  the API; `--remove` deletes only rules whose description starts with
  `Agent readiness:`. Existing CSP rules are not modified.

```bash
bash scripts/cloudflare-agent-readiness.sh --dry-run
CF_API_TOKEN=... bash scripts/cloudflare-agent-readiness.sh   # operator only, with approval
CF_API_TOKEN=... bash scripts/cloudflare-agent-readiness.sh --remove  # rollback
```

### 1. URL Rewrite (`http_request_transform`)

Rule description: `Agent readiness: Markdown negotiation to index.md`

```txt
Filter:   (http.host eq "tooltician.com" and lower(http.request.headers["accept"][0]) contains "text/markdown" and ends_with(http.request.uri.path, "/"))
Action:   Rewrite URI path dynamically to:
          concat(http.request.uri.path, "index.md")
```

`/` becomes `/index.md`, `/en/` becomes `/en/index.md`, and so on. Requests
without `Accept: text/markdown` are untouched (HTML remains the default).
`contains`/`ends_with`/`lower`/`concat` are used instead of `matches` (which
requires Business/Enterprise).

### 2. Response Header Transform (`http_response_headers_transform`)

All rules append at the end (last rule wins). They touch only the listed
headers, leaving the existing CSP/Permissions-Policy rules intact.

| Description | Filter | Headers (set) |
| --- | --- | --- |
| `Agent readiness: Vary Accept (HTML and Markdown)` | `(http.host eq "tooltician.com" and (lower(http.request.headers["accept"][0]) contains "text/markdown" or ends_with(http.request.uri.path, "/")))` | `Vary: Accept, Accept-Encoding` |
| `Agent readiness: Markdown Content-Type` | `(http.host eq "tooltician.com" and lower(http.request.headers["accept"][0]) contains "text/markdown" and (ends_with(http.request.uri.path, "/") or ends_with(http.request.uri.path, ".md")))` | `Content-Type: text/markdown; charset=utf-8` |
| `Agent readiness: Link discovery headers` | `(http.host eq "tooltician.com" and http.request.uri.path eq "/")` | `Link: </.well-known/ai-catalog.json>; rel="ai-catalog", </llms.txt>; rel="describedby"` |
| `Agent readiness: ARD ai-catalog Content-Type and CORS` | `(http.host eq "tooltician.com" and http.request.uri.path eq "/.well-known/ai-catalog.json")` | `Content-Type: application/ai-catalog+json; charset=utf-8`; `Access-Control-Allow-Origin: *` |

Why `Vary: Accept, Accept-Encoding` with `set`: GitHub Pages already sends
`Vary: Accept-Encoding`; replacing it with the combined value guarantees caches
separate HTML and Markdown variants while preserving content-encoding
negotiation. The Markdown `Content-Type` rule is defensive: origin `.md`
responses already carry `text/markdown; charset=utf-8`, and the `.md` path
branch covers the rewritten request if Cloudflare evaluates the response phase
after the URL rewrite. `Link` is on `/` (homepage) as required for Link
discovery; `rel="describedby"` is a registered relation and `rel="ai-catalog"`
points at the ARD manifest.

### Temporary Workers Routes bridge (retired fallback)

When the repository `CLOUDFLARE_API_TOKEN` secret and the local Wrangler OAuth
token lacked `Zone > Transform Rules > Edit`, a narrow Workers Routes bridge
(`cloudflare/agent-edge/worker.js` with
`cloudflare/agent-edge/wrangler.toml`, deployed by
`scripts/cloudflare-agent-edge.sh`) served the same response contract as a
thin pass-through. It was removed from the live zone on 2026-12-22 after the
Transform Rules were applied; the code and script remain only as a reversible
fallback for a zone whose token cannot manage Transform Rules. Never run the
Worker bridge and Transform Rules together.

- **Routes when active:** exact `tooltician.com/`, exact
  `tooltician.com/.well-known/ai-catalog.json`, and the page prefixes
  `tooltician.com/en/*`, `tooltician.com/es/*`, `tooltician.com/blog/*` (all 264
  indexable registry paths are covered; assets stay outside the Worker).
- **Safety:** every route is created with `request_limit_fail_open: true`; the
  Worker calls `ctx.passThroughOnException()`, has an exact-host guard, passes
  through non-GET/HEAD and non-page traffic untouched, uses
  `redirect: "manual"`, preserves origin CSP/Permissions-Policy and bytes, and
  falls back to HTML if an `index.md` twin is not 200. Routes are not a target
  of same-zone `fetch()`, so `fetch(request)` reaches origin without loops.
- **Token:** `Zone:Read`, `Workers Scripts:Edit`, `Workers Routes:Edit`
  (or a logged-in Wrangler OAuth session; `CLOUDFLARE_ACCOUNT_ID` is derived
  from the zone when omitted).
- **Fallback use:** run `bash scripts/cloudflare-agent-edge.sh --remove` before
  applying `scripts/cloudflare-agent-readiness.sh` once a Transform Rules
  token is available; do not leave both mechanisms active.

```bash
bash scripts/cloudflare-agent-edge.sh --dry-run
CF_API_TOKEN=... bash scripts/cloudflare-agent-edge.sh            # deploy Worker + fail-open routes
CF_API_TOKEN=... bash scripts/cloudflare-agent-edge.sh --remove   # rollback routes + Worker
```

### Verification

```bash
curl -sS -D - -o /dev/null -H 'Accept: text/markdown' -H 'Cache-Control: no-cache' https://tooltician.com/
curl -sS -H 'Accept: text/markdown' https://tooltician.com/ | head -20
curl -sS -D - -o /dev/null https://tooltician.com/.well-known/ai-catalog.json
curl -sS -D - -o /dev/null https://tooltician.com/
node scripts/check-production.mjs                 # tolerant: warns if edge/DNS checks regress
node scripts/check-production.mjs --require-agent-edge --require-dns-aid
```

`scripts/check-production.mjs` hard-checks deployed static assets (robots
signals/Agentmap, `security.txt`, skills index + artifacts + digests,
`ai-catalog.json` + URLs, `webmcp.js`, direct Markdown twins). The
operator-dependent edge checks (Link header, negotiation, `Content-Type`/CORS,
DNS-AID) emit warnings by default so scheduled checks stay green until the
operator acts; pass `--require-agent-edge` (or `REQUIRE_AGENT_EDGE=1`) and
`--require-dns-aid` (or `REQUIRE_DNS_AID=1`) to enforce them.

### Optional DNS-AID and ARD DNS records

`scripts/cloudflare-dns-aid.sh` publishes two optional records (token:
`Zone > Zone > Read` and `Zone > DNS > Edit`, never printed):

- `_index._agents.tooltician.com` SVCB ServiceMode:
  priority `1`, target `tooltician.com.`, value `alpn="h2,h3"`. This is the
  DNS-AID organizational index entrypoint defined in
  `draft-mozleywilliams-dawn-dnsaid`; the target must be a hostname (no
  underscores). Cloudflare's DNS API rejects the draft's optional `well-known`
  SvcParamKey (error `9012`, "Value for SVCB record is invalid"), so the
  catalog path is advertised by the TXT record below (plus robots `Agentmap`,
  HTML `<link rel="ai-catalog">`, and the well-known JSON itself).
- `_catalog._agents.tooltician.com` TXT:
  `url=https://tooltician.com/.well-known/ai-catalog.json` (optional ARD DNS
  discovery mechanism).

```bash
bash scripts/cloudflare-dns-aid.sh --dry-run
CF_API_TOKEN=... bash scripts/cloudflare-dns-aid.sh            # operator approval required
CF_API_TOKEN=... bash scripts/cloudflare-dns-aid.sh --remove   # removes only Agent readiness records
```

No `_a2a._agents`, `_mcp._agents`, or `_search._agents` records are published
because there is no A2A agent, MCP server, or search endpoint. DNS-AID
recommends DNSSEC; the script does not change DNSSEC (that stays an explicit
operator decision). The scanner queries `_index._agents` SVCB/HTTPS and TXT
plus `_a2a`/`_mcp`; only publish records for real services.

## Live status and score expectations (2026-12-22)

- Live baseline before this work: Level 1 (Basic Web Presence), 3/13 scored
  checks (`robotsTxt`, `sitemap`, `robotsTxtAiRules`).
- Static repository changes are deployed (PR #241 merged; GitHub Pages deploy
  succeeded): `/.well-known/security.txt` and all `.well-known/*` now return
  200, `robots.txt` has Content-Signal + Agentmap, the Agent Skills index and
  ARD catalog validate, WebMCP registers 5 tools, and the Markdown twins are
  live (direct `.md` URLs return `text/markdown; charset=utf-8`).
- DNS records are live and verified by DoH: `_index._agents.tooltician.com`
  SVCB `1 tooltician.com. alpn=h2,h3` and `_catalog._agents.tooltician.com` TXT
  `"url=https://tooltician.com/.well-known/ai-catalog.json"`. Live scan is now
  **Level 4 (Agent-Integrated), 10/13**: `robotsTxt`, `sitemap`, `linkHeaders`,
  `dnsAid`, `markdownNegotiation`, `robotsTxtAiRules`, `contentSignals`,
  `agentSkills`, `webMcp`, and `ard` pass. `dnsAid` passes with
  `dnssecValidated: false`; DNSSEC remains pending an operator/registrar
  decision. ARD now reports the conformant `application/ai-catalog+json` media
  type.
- The edge checks are served by the CF Transform Rules (URL Rewrite + Response
  Header Transform) applied on 2026-12-22 through a temporary scoped API token
  (`Zone:Read` + `Transform Rules:Edit`), deleted after applying. The temporary
  Workers Routes bridge was removed; `node scripts/check-production.mjs
  --require-agent-edge --require-dns-aid` passes live.
- `apiCatalog`, `mcpServerCard`, and `a2aAgentCard` remain honestly absent (no
  public API/MCP/A2A endpoint).
- Informational/neutral checks (`searchForAgents`, OAuth/auth metadata,
  Web Bot Auth, commerce) are not scored or are not applicable.

## Rollback

- Edge Transform Rules: `bash scripts/cloudflare-agent-readiness.sh --remove`
  (or delete the four response rules and one URL Rewrite rule in the
  Cloudflare dashboard). These rules are currently active in production.
- Temporary Workers Routes bridge (currently inactive/removed):
  `CF_API_TOKEN=... bash scripts/cloudflare-agent-edge.sh --remove` (deletes
  the routes and Worker; verify baseline headers afterward).
- DNS records: `bash scripts/cloudflare-dns-aid.sh --remove`.
- Repository rollback: revert the commit; the build stops generating twins and
  stops syncing the skills index. Hidden-file deployment and links are covered
  by `tests/agent-readiness.mjs` source + `--built` checks.
