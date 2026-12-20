# Keyword Research ES-first (Plan 022)

Method: free sources only — 4 small-sample web searches (Sep 2026) across ES
automatización-pymes, "higiene técnica web", herramientas-internas-pymes, and
sitios-estáticos SERPs. No Search Console export was provided, so confidence is
capped at MED per plan; no row claims HIGH. No paid tools, no credentials, no
scraping.

Rules applied: commercial intent → existing service page, never NEW. Every NEW
row is an informational article that converts THROUGH exactly one mapped service
page (its CTA). Kill criterion per row: impressions window is 60 days post-publish
unless the row says otherwise.

> **Review checkpoint:** the pilot guides' day-60 review, Search Console
> setup, and the next-batch rule live in
> [`content-pilot-review.md`](content-pilot-review.md). Do not publish the
> remaining NEW rows (#5, #6, #8, #9) before that review passes.

## Indexable-URL inventory (no-cannibalization basis, verified 2026-09-16)

Source: `src/pages` walk (no `dist/` in worktree; drift confirmed CLEAN against
plan STATE — no new/changed pages).

- Homepages: `/`, `/en/`, `/es/`
- EN services: `/en/services/financial-tooling/`, `/en/services/internal-tools/`,
  `/en/services/python-automation/`, `/en/services/recurring-data-collection/`,
  `/en/services/static-sites/`, `/en/services/web-technical-hygiene/`
- ES servicios: `/es/servicios/automatizacion-python/`,
  `/es/servicios/herramientas-financieras/`,
  `/es/servicios/herramientas-internas/`,
  `/es/servicios/higiene-tecnica-web/`,
  `/es/servicios/recoleccion-recurrente-datos/`, `/es/servicios/sitios-web/`
- Work: `/en/work/`, `/es/trabajo/`
- Legal/engagement ×2 locales: `/en|/es/{privacy,cookies,terms,engagement}/`

## Keyword table (10 rows; 8 ES + 2 EN)

| # | Query | Locale | Intent | Difficulty + why | Target | Cannibalization verdict | Service-CTA mapping | Kill criterion | Confidence |
|---|---|---|---|---|---|---|---|---|---|
| 1 | automatizar reportes de Excel con Python | ES | informational | MED — ES SERP is enterprise RPA vendors, SaaS listicles and forum tutorials; no consultant-led page speaks to SME owners | NEW (article) | none — nearest /es/servicios/automatizacion-python/ targets hire-a-consultant intent, this targets how-to research | exactly one: /es/servicios/automatizacion-python/ | < top-20 impressions/60d → drop CTA, keep as unlinked note | MED |
| 2 | qué es una página web estática y cuándo conviene | ES | informational | MED — SiteGround ES / Kinsta ES / Shopify ES own the tool-centric explainer; the consultant cost/maintenance angle is uncovered | NEW (article) | none — nearest /es/servicios/sitios-web/ targets hire-to-build intent, this targets should-I explainer intent | exactly one: /es/servicios/sitios-web/ | < top-20 impressions/60d → drop CTA, keep as unlinked note | MED |
| 3 | consultor automatización Python pymes | ES | commercial | MED — SERP is RPA platforms and AI-training consultancies; bespoke solo-consultant results are thin | EXISTING /es/servicios/automatizacion-python/ | none — this IS /es/servicios/automatizacion-python/ per the commercial→existing rule; nearest sibling /es/servicios/herramientas-internas/ targets internal-tooling builds, this targets automation engagements | n/a (commercial maps to existing page) | < top-10 impressions/60d → reword H1/CTA on the existing page, do NOT create a new page | MED |
| 4 | auditoría técnica web para negocios pequeños | ES | informational | LOW — coined "higiene técnica web" has ~zero literal competition; plain-language audit queries are served only by generic translated guides | NEW (article) | none — nearest /es/servicios/higiene-tecnica-web/ targets hire-for-audit intent, this targets do-I-need-one research | exactly one: /es/servicios/higiene-tecnica-web/ | < top-20 impressions/60d → drop CTA, keep as unlinked note | MED |
| 5 | controlar mi negocio en Excel vs herramienta a medida | ES | informational | LOW — inferred thin: adjacent SERP is generic consultoras plus SaaS listicles, no build-vs-spreadsheet piece for owners | NEW (article) | none — nearest /es/servicios/herramientas-internas/ targets commission-a-build intent, this targets Excel-pain research | exactly one: /es/servicios/herramientas-internas/ | < top-20 impressions/60d → drop CTA, keep as unlinked note | LOW |
| 6 | cómo vigilar precios de la competencia automáticamente | ES | informational | LOW — inferred thin: price-tracking SERP is SaaS tools, no consultant-led recurrent-collection piece for Latam/ES SMEs | NEW (article) | none — nearest /es/servicios/recoleccion-recurrente-datos/ targets hire-for-pipeline intent, this targets is-this-possible research | exactly one: /es/servicios/recoleccion-recurrente-datos/ | < top-20 impressions/60d → drop CTA, keep as unlinked note | LOW |
| 7 | desarrollo de herramientas internas a medida | ES | commercial | MED — SERP is large generic consultoras and SaaS listicles; the solo-dev custom-build angle is thinly served | EXISTING /es/servicios/herramientas-internas/ | none — this IS /es/servicios/herramientas-internas/ per the commercial→existing rule; nearest sibling /es/servicios/automatizacion-python/ targets script-automation engagements, this targets internal-product builds | n/a (commercial maps to existing page) | < top-10 impressions/60d → reword H1/CTA on the existing page, do NOT create a new page | MED |
| 8 | automatizar facturas y conciliación pequeña empresa | ES | informational | LOW — inferred thin: invoicing SERP is SaaS billing tools, no bespoke-reconciliation piece for small firms | NEW (article) | none — nearest /es/servicios/herramientas-financieras/ targets hire-to-automate-finance intent, this targets manual-bookkeeping-pain research | exactly one: /es/servicios/herramientas-financieras/ | < top-20 impressions/60d → drop CTA, keep as unlinked note | LOW |
| 9 | static site vs WordPress for small business | EN | informational | MED — Yoast / Simply Static / Publii own the tool-centric explainer; the solo-consultant cost-and-upkeep angle is thinner | NEW (article) | none — nearest /en/services/static-sites/ targets hire-to-build intent, this targets platform-choice research | exactly one: /en/services/static-sites/ | < top-20 impressions/60d → drop CTA, keep as unlinked note | MED |
| 10 | custom internal tools consultant small business | EN | commercial | LOW — inferred thin: EN SERP is global agencies and low-code SaaS; solo-consultant SMB angle unobserved, treat cautiously | EXISTING /en/services/internal-tools/ | none — this IS /en/services/internal-tools/ per the commercial→existing rule; nearest sibling /en/services/python-automation/ targets script-automation engagements, this targets internal-product builds | n/a (commercial maps to existing page) | < top-10 impressions/60d → reword H1/CTA on the existing page, do NOT create a new page | LOW |

Verification: 10 complete rows; 8 ES (rows 1–8) ≥ 7; commercial rows (3, 7, 10)
all target existing pages, zero NEW; every NEW row (1, 2, 4, 5, 6, 8, 9) carries
exactly one CTA plus a kill; zero NEW rows compete with an inventoried URL (each
verdict names the nearest page and separates its intent).

## Ranked picks (3)

1. Row 1 — automatizar reportes de Excel con Python → /es/servicios/automatizacion-python/. Rationale: strongest intent × winnability × CTA fit — Excel pain is the modal SME entry point and the ES SERP has no consultant-led answer. Day-60 kill: < top-20 impressions/60d → drop CTA.
2. Row 4 — auditoría técnica web para negocios pequeños → /es/servicios/higiene-tecnica-web/. Rationale: the bespoke HTW category has ~zero literal competition, and a plain-language bridge article is the cheapest way to test whether anyone searches for it. Day-60 kill: < top-20 impressions/60d → drop CTA.
3. Row 2 — qué es una página web estática y cuándo conviene → /es/servicios/sitios-web/. Rationale: the explainer SERP has proven ES volume (hosting vendors rank for it) with the consultant angle still open, and the CTA page is the strongest proof surface. Day-60 kill: < top-20 impressions/60d → drop CTA.

## Addendum 2026-12-20 — Batch 2 guides (rows 11–15)

Five guides shipped in `/es/guias/` by operator instruction (branch
`feat/guias-evergreen-b2b`), deviating knowingly from the two-per-batch rule in
`content-pilot-review.md` §6. Queries below were assigned post-hoc (not part of
the Sep-2026 sample); confidence stays capped at MED per the method above.
Each guide keeps exactly one service CTA and the standard kill criterion
(< top-20 impressions/60d → drop CTA). Review protocol: `content-pilot-review.md` §8.

| # | Primary query (assigned) | Intent boundary vs. nearest sibling | Target | CTA |
|---|---|---|---|---|
| 11 | por qué mi web recibe visitas pero no genera contactos | Self-diagnosis checklist (free, 30 min) vs. row 4 auditoría (hire-a-review intent) | NEW `/es/guias/checklist-diagnostico-web/` | `/es/servicios/higiene-tecnica-web/` |
| 12 | automatizar conciliación bancaria pequeña empresa | Monthly closing reconciliation (cartola vs. facturas → contabilidad) vs. row 1 recurring management reports | NEW `/es/guias/de-excel-a-python-conciliaciones/` | `/es/servicios/automatizacion-python/` |
| 13 | Zapier vs. script a medida / Zapier caro | Tool-choice decision vs. row 15 guide (operating failures once built) | NEW `/es/guias/nocode-vs-python-integraciones/` | `/es/servicios/automatizacion-python/` |
| 14 | por qué mi página web tarda en cargar | Speed deep-dive self-diagnosis vs. row 4 audit (speed is one item inside it) and row 11 (speed as one conversion blocker) | NEW `/es/guias/diagnosticar-web-lenta/` | `/es/servicios/higiene-tecnica-web/` |
| 15 | por qué falla mi automatización en producción | Practitioner operations intent (adjacent buyer) vs. row 13 decision intent | NEW `/es/guias/errores-automatizacion-produccion/` | `/es/servicios/automatizacion-python/` |

Cannibalization watch (rows 11/14 vs. row 4; row 12 vs. row 1): if Search
Console shows the same query generating impressions on both siblings, the
stronger URL keeps the query and the weaker one is re-angled to its primary
intent (title/H1) — decision only with data, never preemptively. The guides
already cross-link with descriptive anchors at the boundary, and every ES
service page links back to its guides from `src/data/guides.ts`.

## Addendum 2026-12-20 (2) — Recommended next pieces (rows 16–20)

Registered after the pilot review (`content-pilot-review.md` §7, data pulled
from Search Console on 2026-12-20, window 2026-09-19 → 2026-12-18) and the
batch-2 publication. Hard-data basis: guide demand exists (row 1: 110 imp.;
row 2: 262 imp.) while ES service landings capture almost none on their own
(automatización 16, herramientas internas 9, financieras 10, recolección
recurrente 1 imp.); three services have no guide at all. Nothing here ships
before the batch-2 window closes (deploy + 60d), except row 19 (blog track,
no pending window). Standard kill criterion per row unless noted.

| # | Piece (assigned primary query) | Hard-data basis | Target | CTA / note |
|---|---|---|---|---|
| 16 | GUÍA — cómo vigilar precios de la competencia automáticamente | Row 6 difficulty LOW (SaaS-tool SERP, no consultant piece for Latam SMEs); the site's own programmatic data pages (chile-hub) already earn thousands of impressions, proving data-product demand | NEW `/es/guias/vigilar-precios-competencia/` | Exactly one: `/es/servicios/recoleccion-recurrente-datos/` (1 imp., zero guides). Reciprocal boundary vs. one-off scraping: continuous monitoring intent |
| 17 | GUÍA — controlar mi negocio en Excel vs. herramienta interna a medida | Row 5 of this file (LOW); Excel-pain demand now measured, not inferred: row 1 guide 110 imp. with variants «automatizar informes excel» / «automatizar excel con python» | NEW `/es/guias/excel-vs-herramienta-interna/` | Exactly one: `/es/servicios/herramientas-internas/` (9 imp., zero guides). Boundary vs. rows 1 (recurring reports) and 12 (closing reconciliation): stock/customer/order control decision |
| 18 | GUÍA — automatizar facturación y cobranza en una pyme | Row 8 adjacent (invoicing SERP is SaaS billing tools); financial pain adjacent to the validated conciliación intent (row 12) | NEW `/es/guias/automatizar-facturacion-cobranza/` | Exactly one: `/es/servicios/herramientas-financieras/` (10 imp., zero guides). Boundary vs. row 12: receivables cycle (issue/remind/collect) vs. bank reconciliation at close |
| 19 | BLOG — benchmark reproducible, segunda parte (p. ej. Python 3.15 vs. 3.14 seis meses después) | Strongest measured traffic on the site: EN benchmark page 4.439 imp. / 91 clicks; «python 3.13 vs 3.15» query family sums hundreds of impressions. Blog track, no pending measurement window | NEW blog article (EN+ES pair, blog rules apply) | No service CTA; credibility proof for Automatización. Publishable any time |
| 20 | GUÍA CONDICIONAL — página web estática vs. WordPress para una pyme | Row 2 guide already captures the definitional demand (262 imp., queries «que es una pagina web estatica» 65 imp.) but at position 33,3 with 1 click: the leak is position/CTR, not missing content. Row 9 (EN) researched the comparison intent at MED | NEW only if the row-2 guide reaches top-10 AND Search Console shows comparison queries («estatica vs wordpress» family) | Exactly one: `/es/servicios/sitios-web/`. Until then: retitle/CTR work on the existing guide instead of a new URL |

Explicitly NOT recommended (data-backed): more auditoría técnica web content
(row 4 measured 1 impression in ~91 days — demand absent, not a CTR problem);
another Excel-reports guide (variants already land on the row-1 guide at
position 17,7 — fix position/CTR on that URL); more speed/reconciliation
guides until batch 2 (rows 11–15) completes its 60-day window.

Sequencing: publish rows 16–17 first after the batch-2 window (best
demand × orphan-offer × low difficulty); row 18 next; row 19 (blog) anytime;
row 20 only when its condition triggers.
