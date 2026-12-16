# Numismática de Chile — maintenance notes

Public section: `/es/numismatica/` (ES-only, like `/es/guias/`). Content source of truth is
`src/data/numismatica.ts`; pages under `src/pages/es/numismatica/` are generated from it.

## Data provenance (consulted 2026-12-16)

- **Mintages per year, mint, and catalogue reference values (UNC/XF/VF in USD):**
  World Coins Catalog / Foronum type pages (`worldcoinscatalog.com/chile/<id>-<denomination>`).
  Each `CoinType.sourceUrl` links its sheet. Missing mintages stay `null` and render as
  “Sin dato en la fuente” — never estimated.
- **Type specifications** (diameter, composition, edge, portrait, circulation dates):
  Banco Central de Chile reference tables for the Chilean peso.
- **$100 centennial (2025):** Banco Central announcement of 2025-06-24 (30,000,000 minted),
  added manually as a fourth $100 type.
- **Prices:** USD catalogue references converted to CLP at a fixed, dated rate
  (`PRICE_EXCHANGE_CLP_PER_USD`, `PRICE_REF_DATE` in the data file). Refresh cadence: re-check
  the source once a year (or when a new commemorative appears), update both constants and the
  `PRICE_REF_DATE` label, then re-run `npm run build && npm test`.
- **Photos:** every type (plus the CHIIE variety) has an obverse+reverse reference photo in
  `public/images/numismatica/tipos/<wcSlug>.{avif,webp}` (AVIF with WebP fallback via
  `CoinPhoto.astro`); `typePhotos` in the data file maps wcSlug -> path. Credits for all
  photos are declared once, on the methodology page — not per image. Commons photos keep
  their `photos` entries for that page. Verify any new image visually (denomination, year,
  side) before assigning it to a type, and add its credit to the methodology list.

## Structure

- Hub `index.astro`: denomination grid, year search chips, visual identifier, low-mintage
  featured list, FAQ, moderated corrections form (existing Formspree endpoint, subject-tagged).
- `[denominacion]/index.astro`: types, mintage chart, per-year table.
- `[denominacion]/[anio]/index.astro`: per-year fiche (variants table, value tier, checklist).
- Static subpages: `errores/`, `conservacion/identificar/`, `metodologia/`.
- Routes: `numismaticaRouteGroups` in the data file, spread into `src/data/routes.ts`
  (imported with explicit `.ts` extension so Node-based tests can load `routes.ts`).

## Extending the catalog

1. Add/refresh `CoinYear` rows inside the relevant type; keep `null` for unknown mintages.
2. For a new type, add a `CoinType` with its World Coins Catalog `sourceUrl`.
3. Run `node tests/numismatica.mjs` — route-group coverage for new year pages is asserted.
4. New photos: verify license on Commons, resize to ≤1000 px, add a `PhotoCredit` entry.
