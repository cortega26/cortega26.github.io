# Numismática de Chile — maintenance notes

Public section: `/es/numismatica/` (ES-only, like `/es/guias/`). Content source of truth is
`src/data/numismatica.ts`; pages under `src/pages/es/numismatica/` are generated from it.

## Data provenance (consulted 2026-12-16; BCCh official mintages added 2026-12-17)

- **Mintages per year, mint, and catalogue reference values (UNC/XF/VF in USD):**
  World Coins Catalog / Foronum type pages (`worldcoinscatalog.com/chile/<id>-<denomination>`)
  are the source for the catalogue reference values and for most mintages
  (`mintageSource: 'wcc'`). Each `CoinType.sourceUrl` links its sheet. Official BCCh mintages
  use their own `mintageSource` id and metadata in `MINTAGE_SOURCES` (see below). Missing
  mintages stay `null` and render as “Sin dato en la fuente” — never estimated. `CoinYear` is
  discriminated: a non-null `mintage` requires a valid `mintageSource`, and a `null` mintage
  must not carry one.
- **BCCh official mintages (consulted 2026-12-17):** three 2023 entries carry
  `mintageSource: 'bcch-ta-106-2026'` from the Banco Central de Chile response to a Ley 20.285
  transparency request (Reg. GG 106/2026, 24 Mar 2026): $10 2023 = 261,100,000; $50 2023 =
  24,000,000; $500 2023 = 34,000,000 (millions of pieces, one decimal, ±50,000; aggregate by
  denomination/calendar year, no variant or mint breakdown). The original PDF is behind
  Incapsula; we verified the Wayback copy of 2026-08-14 (`BCCH_MINTAGE_TA_ARCHIVE_URL`). The
  same response also reports mintages for coins not yet in the catalogue — $100 2023 (57.6 M)
  and $50 2024 (30.0 M) — and a 2026 projection; do **not** load projections as real mintages,
  and adding those missing fichas (price refs/photos) is a separate decision. The 2025 $100
  centennial entry uses `mintageSource: 'bcch-centenario-2025'` from the BCCh announcement of
  2025-06-24 (30 million pieces; Wayback copy 2026-09-22); TA 106/2026 confirms 30.0 M for
  $100 in 2025, without a variant breakdown. If BCCh later clarifies aggregates, revert the
  affected row to `mintage: null` (keeping the source model) and update tests/copy.
- **Mintage coverage (2026-12-17):** 84 of 208 year entries have at least one published mintage
  (124 do not; `$500` has 1 of 18, 2023). Sources: 80 entries include WCC figures, 3 have BCCh
  TA 106/2026 figures and 1 has the BCCh 2025 centenary announcement. This is computed live on
  the hub, denomination pages and methodology page — do not hardcode new counts in copy:
  `entriesWithMintage` / `mintageOf` patterns derive them from the data. Denomination charts
  render only years with a published figure and list the rest under “Sin dato en la fuente”; if
  a denomination has no figure at all, render `.chart-empty` instead of an empty chart. The hub
  rarity index picks the lowest-mintage year per denomination with known data and shows
  denominations without data as non-ranked `.rarity-row--missing` rows. Hub period labels and
  finder year options come from the actual min/max catalog years, never `new Date()`.
- **Second-source audit (2026-12-17, pending):** Wayback snapshots of Numista type pages
  (N#2756 $10, N#2834 $50, N#2302/$2845 $100, N#2722 $500) would fill ~75 of the 129 missing
  type-year rows (mostly 1992–2019 for $10/$50/$100/$500), but the live site blocks automated
  access and API v3 requires a key (`401 Missing API Key`). Numista is not independent from WCC
  (26 of 27 overlapping mintages match exactly; 2010 $10 disagrees: WCC 375,000,000 vs Numista
  375,500,000) and its pages sometimes group mints/variants. If a Numista key is obtained,
  import with per-row `mintageSource` ids (e.g. `numista-<N>`), add registry metadata, and keep
  the provenance visible; do not scrape. Allnumis was audited and rejected (only adds 1986 $10;
  no citations). `$1` and `$5` Numista pages could not be verified; 2021–2022 remains missing
  for $10/$50/$100. For a historical BCCh series (1975–2022), file a Ley 20.285 request asking
  for definition/granularity, treatment of commemoratives/proof sets, and a machine-readable
  format; each response gets its own source id. Draft: `docs/solicitud-acunacion-bcch.md`.
- **Type specifications** (diameter, composition, edge, portrait, circulation dates):
  Banco Central de Chile reference tables for the Chilean peso.
- **$100 centennial (2025):** BCCh announcement of 2025-06-24 (30,000,000 pieces;
  `mintageSource: 'bcch-centenario-2025'`), added manually as a fourth $100 type; see BCCh
  bullet above.
- **CHIIE error variant ($50, KM 219.3, 2008–2009):** separate WCC sheet
  (`6853-50-pesos-error-chiie`, consulted 2026-12-16) stored in `chiieValues` (USD UNC/XF/VF;
  2009 VF not published; mintage `null`). `valueTierFromUsd` feeds the dual verdict on the 2008
  and 2009 fichas. If the source changes, update `chiieValues` alongside `PRICE_REF_DATE`.
- **Prices:** USD catalogue references are kept as the source value and shown with a rounded CLP
  approximation. Convert with `usdToClpRef` at the fixed reference rate
  (`PRICE_EXCHANGE_CLP_PER_USD = 1032`), then format with `formatCLPApprox` (rounds to tens
  < 1,000; hundreds < 10,000; 500s < 100,000; thousands above) and `formatUSDRef` for the
  original USD. Never display raw `Math.round(usd * 1032)` values: false precision. Dates come
  from constants: `PRICE_REF_DATE` (edition), `PRICE_CONSULTED_LABEL` (16 Dec 2026) and
  `PRICE_NEXT_REVIEW_LABEL` (Dec 2027). Refresh once a year or when a new commemorative
  appears, update all four constants/labels and the CHIIE values if needed, then run
  `npm run build && npm test`.
- **What the USD values are (and are not):** they are World Coins Catalog's own estimates,
  not averages of closed sales and not buy offers. WCC states its figures are estimates and
  "a guide for comparison, not a selling price"; it does not publish its formula, primary
  sources or sample size. Every price surface (methodology, hub, fichas, denomination tables,
  errors, glossary) must keep the disclaimer that these are third-party catalog estimates
  with non-public methodology, not sales averages or purchase offers. Do not describe them as
  "market price", "real price" or "average sale". If a second source or verified sold comps
  are added later, label them explicitly as a separate observation type with source/date/grade.
- **Photos:** every type (plus the CHIIE variety) has an obverse+reverse reference photo in
  `public/images/numismatica/tipos/<wcSlug>.{avif,webp}` (AVIF with WebP fallback via
  `CoinPhoto.astro`), transparent cutouts shown on white plates; `typePhotos` maps
  wcSlug -> path and `typePhotoYears` records the photographed specimen's year. These files
  are generated from the credited World Coins Catalog (Foronum) originals with
  `npm run photos:sync` (`scripts/sync-numismatica-photos.mjs`): it downloads each
  `sourceUrl` original, clears the faint alpha-1..15 fringe, removes stray alpha islands,
  inpaints the red inspection ellipse from the CHIIE photo without touching the “CHIIE”
  lettering, and re-encodes both formats with high-quality alpha. Do not hand-replace them
  with re-encoded copies; `npm run photos:check` (also in `npm test`) audits alpha edges,
  components, dimensions and the CHIIE cleanup. The 2025 $100 original is only 381×198, so
  `typePhotoMaxDisplayWidth` caps its rendered width instead of upscaling it.
  Year fichas use a curated specific-year photo when available: **83 of 208** entries after
  the strict two-pass audit of 2026-12-17 (`yearPhotos`, `yearPhotoSources`,
  `yearPhotoDimensions` in the data file; files under `public/images/numismatica/anos/`,
  rendered via `YearPhoto.astro`). The bar is visual: **the year struck on the coin itself
  must be legible in the image and match the ficha year**. Rejected: mismatched years (e.g.
  `10-pesos-1989` showed 1981, `10-pesos-1991` showed 1993, `10-pesos-1999` showed 1990,
  `100-pesos-2013` showed 2014, `5-pesos-1989` showed 1981, `500-pesos-2018` showed 2008),
  obverse-only or illegible-year photos (the year cannot be verified), wrong
  denomination/country, placeholders, albums or banknotes, multi-coin lots, slabs with
  labels, added flag stickers, visible watermarks, and tiny or washed-out images. Fichas
  without a verified photo fall back to their type photo. Before adding a candidate, read
  the date on the coin, require an exact match with the ficha, add its real dimensions, and
  never re-add a rejected file without new visual evidence. Type photos (`typePhotos` /
  `typePhotoYears`) and static/error photos were also checked in the same pass (25 type
  photos, 4 static photos, 20 error photos; no year/label mismatch found). Credits for all
  photos are declared once, on the methodology page — not per image.

## Performance & OG cards

- **Table thumbnails:** `npm run photos:thumbs` (`scripts/build-numismatica-thumbs.mjs`) derives
  160 px AVIF/WebP thumbnails for every `yearPhotos` key into
  `public/images/numismatica/thumbs/`, and 480w/800w responsive variants for error photos into
  `public/images/numismatica/errores/resp/`. Run it whenever year photos or error photos change
  (or a new year photo is added); `tests/numismatica.mjs` fails if any thumbnail/variant is
  missing or wider than expected. The denomination table must use the `thumbs/` `<picture>`,
  never the full-size `anos/` original.
- **OG cards:** `src/pages/og/numismatica/[slug].jpg.ts` generates 220 JPEG cards (1200×630)
  at build time: `hub`, `identificar`, `errores`, `conservacion`, `glosario`, `metodologia`,
  the six denomination slugs and every `<denominacion>-<anio>` ficha. Keep `ogImage`
  (`https://tooltician.com/og/numismatica/<slug>.jpg`), `ogImageType="image/jpeg"` and
  `ogImageAlt` in sync when adding a page. The endpoint embeds each coin image as a cached PNG
  data URI and renders SVG→JPEG with `sharp` (~24 s extra build time). Static/informational
  pages keep the default PNG card from `BaseLayout`.

## Structure

- **Navigation:** every numismatica page passes `numismaticaPrimaryItems` (only
  «Numismática») to `Navbar` and renders `<NumismaticaSectionNav current="…" />` right after
  it. The subnav is fixed under the navbar (`top: var(--nav-height)`, 44 px) and the six
  links live in `src/data/numismaticaNav.ts` (`catalogo`, `identificar`, `errores`,
  `conservacion`, `glosario`, `metodologia`). Catalog pages (hub, denomination, year fiche)
  use `current="catalogo"`. `NumismaticaSectionNav` adds `main { padding-top: 44px }` and
  re-bases `scroll-margin-top` for `[id]` targets; the errors page overrides it to also clear
  its sticky `.error-index-bar` (+5rem).
- **Identifier:** `NumismaticaIdentifier` is collapsed until a filter is applied on both the
  hub and `/identificar/`; a `data-id-toggle` button expands the full type list. Each result
  links to `/es/numismatica/<slug>/#<wcSlug>`, so denomination type cards must keep their
  `id={t.wcSlug}` and `.type-card` scroll offset.
- Hub `index.astro`: denomination grid, year search (denomination-dependent year options,
  URL state `?denominacion=&anio=`, disabled submit until a selection, “Ver todas las fichas”
  link for single-denomination filters), visual identifier, low-mintage featured list, FAQ,
  moderated corrections form (existing Formspree endpoint, subject-tagged).
- `[denominacion]/index.astro`: types, mintage chart, per-year table.
- `[denominacion]/[anio]/index.astro`: per-year fiche (variants table, value tier, checklist).
- Static subpages: `errores/`, `conservacion/identificar/`, `metodologia/`, `glosario/`.
  `errores/` renders `coinErrors` with two groups: foto-backed cases
  (`coinPhoto` for the WCC CHIIE image; `photos` under `public/images/numismatica/errores/`
  for Wikimedia Commons images — Chilean error coins by Jespinos plus illustrative foreign
  examples marked `illustrative: true` and labelled “Ejemplo ilustrativo · no es moneda
  chilena”) and the general error-type catalog plus false errors. Each photo needs
  `credit`, `license` and `sourcePage`; `tests/numismatica.mjs` checks the files on disk.
  Error-photo credits are listed in metodologia. Press/social photos are never copied:
  only self-licensed files or photos with explicit author permission are added; the errors
  page links to the source for cases without a licensed photo and includes a photo-submission
  callout to `#aportar`. Permission-request template and policy: `docs/numismatica-permisos-fotos.md`.
- `src/data/numismaticaGlossary.ts` is the glossary source of truth (grade terms, grade
  equivalences table, coin terms). `NumismaticaGlossaryRef.astro` renders abbreviations as
  linked `<abbr>` terms to `/es/numismatica/glosario/#<id>`; the glossary page anchors every
  term and publishes `DefinedTermSet` JSON-LD.
- Routes: `numismaticaRouteGroups` in the data file, spread into `src/data/routes.ts`
  (imported with explicit `.ts` extension so Node-based tests can load `routes.ts`).

## Accessibility & legibility guards

- **12 px floor:** no `font-size` below `0.75rem` in numismatica templates,
  `NumismaticaIdentifier`, `NumismaticaSectionNav` or `Navbar` (enforced by `tests/numismatica.mjs`).
  Keep micro-labels at `0.75rem` or larger; use spacing/weight instead of shrinking type.
- **Language switch:** numismatica pages are ES-only and pass `hideLangSwitch` to `Navbar`.
  Global pages keep the switch with accessible names that start with the visible label
  (`EN — Cambiar a inglés`, `ES — Cambiar a español`).
- **Touch targets:** chips, subnav links, buttons, year navigation and footer links are at least
  44 px in their interactive dimension; chart rows 40 px. Inline links inside sentences/figcaptions
  are the only accepted exception.
- **Error photos:** `errorPhotoDimensions` (in `src/data/numismatica.ts`) mirrors the native WebP
  dimensions used for `<img width height>`; update it if a photo is replaced
  (`tests/numismatica.mjs` compares it with the files).
- **Heading order:** `/identificar/` tips live under `<h2>Cómo confirmar el tipo</h2>` with `h3`
  cards. Axe should stay at 0 violations on the nine audited templates.

## Progressive enhancement (no-JS)

- `BaseLayout.astro` loads `/assets/js/reveal-init.js` synchronously in `<head>`. It adds
  `.has-js` only when JavaScript executes; `global.css` scopes the reveal hiding to
  `.has-js .reveal`, so without JS (or if the init script fails) all content stays visible.
  `site-layout.js` observes `.reveal`, falls back to revealing everything when
  `IntersectionObserver` is missing, and sets `data-reveal-ready`; `reveal-init.js` reveals
  everything on `window.load` if `site-layout.js` never signals readiness.
- Interactive-only controls carry `data-js-only`; static fallbacks carry `data-nojs`
  (hidden when `.has-js` is present). The hub finder, `NumismaticaIdentifier` and the ficha
  share button use this pattern: without JS the controls are hidden and visitors get direct
  denomination links, the full static type list, and copy-the-URL guidance. Every new
  JS-dependent control in this section must ship an equivalent fallback.

## Extending the catalog

1. Add/refresh `CoinYear` rows inside the relevant type; keep `null` for unknown mintages. Any
   non-null `mintage` must include `mintageSource` (TypeScript enforces it); add new sources to
   `MINTAGE_SOURCES` with label, URL/archive, document and consultation dates, granularity and
   precision note.
2. For a new type, add a `CoinType` with its World Coins Catalog `sourceUrl`.
3. Run `node tests/numismatica.mjs` — route-group coverage for new year pages is asserted.
4. New photos: verify license on Commons, resize to ≤1000 px, add a `PhotoCredit` entry.
   For a new type photo, add its `sourceUrl` and run
   `npm run photos:sync -- --only <wcSlug>`; then `npm run photos:check`.
