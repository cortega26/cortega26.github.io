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
| 2026-12-20 | yes | `/es/guias/automatizar-reportes-excel-python/` | 110 (ventana 2026-09-19 → 2026-12-18, «3 meses»; 0 clics) | 17,7 | `keep` — supera el criterio de impresiones (≥20); query principal de intención exacta («automatizar reportes excel python», 23 imp.). Sin baseline para evaluar tendencia de posición: re-medir en la próxima ventana. |
| 2026-12-20 | yes | `/es/guias/auditoria-tecnica-web-negocios-pequenos/` | 1 (misma ventana; 0 clics, queries anonimizadas) | 16,0 | `fail` por el criterio (1 < 20; la ventana medida cubre y supera los 60 días del piloto). La matriz (§5) indica retirar el `ArticleCta` y dejar la guía como nota: **pendiente de confirmación del operador** antes de ejecutar, porque el contexto cambió (el batch 2 la usa como pilar del clúster: checklist y web lenta la enlazan, y la página HTW la enlaza desde `guides.ts`). Si se confirma, ajustar también el guard H-12. |
| 2026-12-20 | yes | `/es/guias/pagina-web-estatica-cuando-conviene/` | 262 (misma ventana; 1 clic) | 33,3 | `keep` — supera el criterio de impresiones; demanda definicional real («que es una pagina web estatica», 65 imp.; pregunta natural larga, 31 imp.) pero posición profunda (pág. 3+) y CTR casi nulo: prioridad de mejora de title/CTR, no de contenido. |

Lectura del piloto (2026-12-20): no aplica la fila «cero impresiones en las tres»
de §5 — dos guías superaron el umbral y la línea de contenido se mantiene. La
demanda medida contradice parcialmente el supuesto de la row 4 del keyword
research: «auditoría técnica web» en lenguaje llano casi no se busca (1 imp. en
~91 días), mientras que «automatizar reportes de Excel con Python» y «qué es una
página web estática» sí tienen demanda, hoy capturada en posiciones 17–33.

## 8. Batch 2 (2026-12-20) — cinco guías, protocolo de medición

Excepción registrada: por instrucción directa del operador se publicaron cinco
guías a la vez en `/es/guias/` (rama `feat/guias-evergreen-b2b`), contra la regla
de §6 (máx. dos por batch tras un piloto aprobado). La mitigación no es
retroactiva: es medir este batch con la misma disciplina, sin publicar más
contenido hasta cerrar su ventana.

- [x] **Precondición (solo operador, fuera del repo):** cumplida el 2026-12-20 —
      confirmado en la sesión GSC del operador: propiedad `sc-domain:tooltician.com`
      verificada (dashboard activo) y `sitemap-index.xml` ya enviado (2026-08-20,
      Correcto). `npm run gsc:check` (`scripts/gsc-verify.mjs`) confirma que el TXT
      `google-site-verification` ya existe en DNS y el `google*.html` responde 200;
      `--apply` solo crearía el TXT si faltara (idempotente).
- [x] **Indexación solicitada (2026-12-20, sesión GSC del operador):** para las 5
      URLs nuevas y el hub `/es/guias/` vía URL Inspection → «Se ha solicitado la
      indexación» (cola de rastreo prioritaria; las 5 guías aún «no está en
      Google», el hub ya indexado). No reenviar: repetir no cambia prioridad.
- [x] **Reindexación posterior (2026-12-20):** aceptada para `/es/`; al intentar
      las páginas de servicio ES, el hub y las guías/blog editados, GSC mostró la
      ventana de **límite de solicitudes de indexación** → no insistir. Reintentar
      solo cuando se restablezca la cuota y únicamente con URLs accionables
      (ver §9: primero los 2 artículos del blog «Descubierta sin indexar», no las
      URLs ya indexadas).
- [x] **Fecha de deploy:** 2026-12-20 15:22 UTC — PR #236 (merge `d0e2a91`), deploy
      GitHub Pages OK; las 5 rutas y el sitemap `200` en producción, home ES con el
      strip y servicios enlazando sus guías. **Ventana de revisión: cierra
      2027-02-18** (60 días desde el deploy).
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
| 2026-12-20 | `/es/guias/checklist-diagnostico-web/` | — | — | — | — | — | `pending` (window closes 2027-02-18) |
| 2026-12-20 | `/es/guias/de-excel-a-python-conciliaciones/` | — | — | — | — | — | `pending` (window closes 2027-02-18) |
| 2026-12-20 | `/es/guias/nocode-vs-python-integraciones/` | — | — | — | — | — | `pending` (window closes 2027-02-18) |
| 2026-12-20 | `/es/guias/diagnosticar-web-lenta/` | — | — | — | — | — | `pending` (window closes 2027-02-18) |
| 2026-12-20 | `/es/guias/errores-automatizacion-produccion/` | — | — | — | — | — | `pending` (window closes 2027-02-18) |

## 9. Auditoría de indexación (2026-12-20, solo lectura)

Reporte de cobertura de `sc-domain:tooltician.com` (`Indexación de páginas`,
actualizado 13/12/26): **534 indexadas, 65 sin indexar**. Una landing, guía o
artículo del sitio no queda fuera salvo los 2 artículos del blog señalados.

| Motivo | Fuente | Páginas | Lectura / acción |
|---|---|---:|---|
| Rastreada: actualmente sin indexar | Google | 44 | Muestras: datos, planes y referencias de `chile-hub` y `assets/docs/scoping-template.md`. Archivos, no páginas. Nada que hacer |
| Descubierta: actualmente sin indexar | Google | 6 | **Accionable:** `/blog/python-a-rust-ai-publicist/` y `/en/blog/python-a-rust-ai-publicist/` (200, `index, follow`, canonical y sitemap OK). + 4 referencias de `chile-hub`. Al restablecerse la cuota de GSC, pedir indexación de esos 2 artículos |
| Página con redirección | Sitio web | 6 | `www` → sin `www`, `http` → `https`, `/index.html` → `/`. Esperado |
| No se ha encontrado (404) | Sitio web | 4 | Rutas filtradas de repos (`/rutificador//blob/_contextdev_/...`, `/chile-hub/reference/...`), no son páginas ni enlaces de este repo |
| 403 | Sitio web | 2 | `/nohemi-palencia[/]` (sitio del portafolio; bloqueo intencional del origen) |
| Error de servidor (5xx) | Sitio web | 1 | `.ipynb` de referencia de `chile-hub`; no es página del sitio |
| Excluida por etiqueta `noindex` | Sitio web | 1 | `soporte.tooltician.com/vecinos/...` (subdominio de soporte; intencional) |
| Canónica alternativa | Sitio web | 1 | `/index.html` → `/` (esperado) |

Nota de operación GSC: la cuota de solicitudes de indexación se agotó el
2026-12-20 tras aceptar `/es/` (además de las 5 guías + hub aceptadas antes).
No insistir con el diálogo de límite: reintentar al día siguiente y priorizar
los 2 artículos «Descubierta» antes que URLs ya indexadas.
