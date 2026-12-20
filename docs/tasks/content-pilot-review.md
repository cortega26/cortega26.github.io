# Content Pilot Review — ES Guides (Plan 023/037)

Cadence: `one review at day 60, then per-batch`. Owner: `site operator`.
Source rules: `docs/tasks/keyword-research-es.md` (kill criteria per row).

## 1. Precondition — Search Console connected (operator)

The kill criteria need impressions, which only Search Console provides. Until
this is done, the review is BLOCKED (record it, do not guess):

1. Search Console → Add property → Domain → `tooltician.com`.
2. Add the TXT record Google gives you to the `tooltician.com` DNS zone
   (Cloudflare) and press Verify.
3. Sitemaps → submit `https://tooltician.com/sitemap-index.xml`.
4. Confirm the panel shows the sitemap as accepted.

## 2. Review window

Pilot batch published `2026-09-16` (commit `0246f64`). Day-60 checkpoint:
`2026-11-15`. Do not judge before the window closes.

## 3. Guides under review

| Guide | Service CTA | Kill criterion |
|---|---|---|
| `/es/guias/automatizar-reportes-excel-python/` | `/es/servicios/automatizacion-python/` | < top-20 impressions in 60 days → drop CTA, keep as unlinked note |
| `/es/guias/auditoria-tecnica-web-negocios-pequenos/` | `/es/servicios/higiene-tecnica-web/` | same |
| `/es/guias/pagina-web-estatica-cuando-conviene/` | `/es/servicios/sitios-web/` | same |

## 4. How to run the review (operator)

1. Search Console → Performance → Search results → filter Page = each guide
   URL above; window = last 60 days; export or note **impressions** and the
   **average position**.
2. Record one row per guide in the dated-runs table of
   `docs/tasks/maintenance-checklist.md`.
3. Apply the decision matrix in §5.

## 5. Decision matrix (per guide)

| Result | Action |
|---|---|
| ≥ top-20 impressions and position improving | Keep guide + CTA; candidate for the next batch |
| < top-20 impressions | Drop the `ArticleCta` from that guide (keep the article as an unlinked note); record why |
| Zero impressions for all three guides | Stop the content track: no new guides; record the verdict in this file |

## 6. Next-batch rule (only after a passing review)

Candidate rows are #5, #6, #8 and #9 in `docs/tasks/keyword-research-es.md`.
Publish at most two per batch, and only if at least one pilot guide passed its
kill criterion. Each new guide must keep exactly one mapped service CTA and
its own 60-day kill criterion. If no guide passes, publish nothing and record
the stop decision here.

## 7. Dated reviews

| Date | Search Console verified? | Guide | Impressions | Avg. position | Decision |
|---|---|---|---|---|---|
| `YYYY-MM-DD` | `yes/no` | ... | ... | ... | `keep/drop/stop` |
| 2026-12-20 | sin registro en el repo — verificar estado actual | piloto (3 guías) | — | — | `blocked` — revisión de 60 días vencida sin datos; el operador confirma si GSC ya está verificado antes de juzgar el batch 2 |
| 2026-12-20 | **yes** (confirmado en vivo en la sesión del operador) | propiedad `sc-domain:tooltician.com` | dashboard: 796 clics, 534 págs. indexadas | — | Precondición §1 cumplida: la propiedad existe y está verificada desde antes (los docs decían "not yet verified", desactualizado). Sitemap `sitemap-index.xml` ya enviado el 2026-08-20, estado Correcto, última lectura 2026-12-17. La revisión por guía del piloto sigue pendiente de correr (§4); el batch 2 entra a ventana solo tras deploy (§8). |

## 8. Batch 2 (2026-12-20) — cinco guías, protocolo de medición

Excepción registrada: por instrucción directa del operador se publicaron cinco
guías a la vez en `/es/guias/` (rama `feat/guias-evergreen-b2b`), contra la regla
de §6 (máx. dos por batch tras un piloto aprobado). La mitigación no es
retroactiva: es medir este batch con la misma disciplina, sin publicar más
contenido hasta cerrar su ventana.

- [x] **Precondición (solo operador, fuera del repo):** cumplida el 2026-12-20 —
      confirmado en la sesión GSC del operador: propiedad de dominio verificada y
      `sitemap-index.xml` ya enviado (2026-08-20, Correcto). Correr `npm run gsc:check`
      (`scripts/gsc-verify.mjs`). Al 2026-12-20 el chequeo en vivo muestra que el
      TXT `google-site-verification` **ya existe en DNS** y el archivo
      `google*.html` responde 200: probablemente solo falta pulsar «Verificar» en
      Search Console (o re-crear la propiedad reutilizando el mismo TXT), no
      agregar DNS. El script con `--apply` agrega el TXT vía API de Cloudflare
      solo si faltara (requiere `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ZONE_ID` y
      `GSC_DNS_TXT_VALUE`; es idempotente). Luego: enviar
      `https://tooltician.com/sitemap-index.xml`, confirmar "sitemap aceptado" y,
      tras el deploy, pedir indexación de las 5 URLs nuevas y del hub.
- [ ] **Registrar la fecha real de deploy** (merge a `master` = deploy vía
      GitHub Actions) en la tabla §8; la ventana de revisión corre 60 días
      desde ese hito, no desde la creación de la rama.
- [ ] **Congelamiento:** sin cambios de title/H1 durante la ventana (salvo
      bugs). El enlazado interno ya quedó en estado estacionario el día 1:
      páginas de servicio ES enlazan sus guías desde `src/data/guides.ts` y las
      guías hermanas se enlazan entre sí en el límite de intención.
- [ ] **Métricas interim (GA4, ya instrumentado):** pageviews por guía y
      clics `data-service-engage` por `serviceId` en `ArticleCta`. Son señal de
      comportamiento, no sustituto de impresiones de Search Console.
- [ ] **Regla anti-canibalización:** si una misma query genera impresiones en
      dos guías hermanas (pares: checklist↔auditoría, web lenta↔auditoría,
      conciliaciones↔automatizar reportes), se decide con los datos de queries:
      la URL más fuerte conserva la query y la otra se reorienta a su intención
      primaria (rows 11–15 en `keyword-research-es.md`). No fusionar ni
      redirigir sin evidencia de 60 días.
- [ ] **Cierre:** aplicar la matriz de §5 guía por guía (misma tabla de abajo);
      si las 5 dan cero impresiones, se detiene la línea de contenido y queda
      registrado aquí, igual que con el piloto.

| Deploy date | Guide | Impressions | Avg. position | Top queries | GA4 views | CTA clicks | Decision |
|---|---|---|---|---|---|---|---|
| pendiente | `/es/guias/checklist-diagnostico-web/` | — | — | — | — | — | `pending` |
| pendiente | `/es/guias/de-excel-a-python-conciliaciones/` | — | — | — | — | — | `pending` |
| pendiente | `/es/guias/nocode-vs-python-integraciones/` | — | — | — | — | — | `pending` |
| pendiente | `/es/guias/diagnosticar-web-lenta/` | — | — | — | — | — | `pending` |
| pendiente | `/es/guias/errores-automatizacion-produccion/` | — | — | — | — | — | `pending` |
