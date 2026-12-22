# Changelog

## 2026-12-22 — Agent readiness: skills, ARD, WebMCP y twins Markdown

### Added
- **Descubrimiento de agentes real:** `public/robots.txt` declara `Content-Signal: ai-train=no, search=yes, ai-input=yes` y `Agentmap: https://tooltician.com/.well-known/ai-catalog.json`; `.well-known/agent-skills/index.json` (RFC 0.2.0) indexa tres `SKILL.md` reales (scoping de servicios, auditoría de higiene web, identificación de monedas chilenas) con digests SHA-256 de bytes crudos; `.well-known/ai-catalog.json` (ARD 0.9) publica solo artefactos existentes (sin MCP/A2A/API Catalog falsos).
- **WebMCP:** `public/assets/js/webmcp.js` registra cinco herramientas locales sin red (`list_services`, `find_service`, `open_service`, `switch_language`, `get_page_context`) con detección de `window.toolManager`, `document.modelContext` y respaldo legacy; se carga en `BaseLayout.astro` y en la home raíz, cubierto por `script-src 'self'` sin cambiar hashes CSP.
- **Twins Markdown:** `scripts/build-markdown-twins.mjs` genera `index.md` junto a cada `index.html` construido (frontmatter + `<main>`), cableado en `npm run build`; el edge de Cloudflare los sirve con `Accept: text/markdown` mediante las reglas de `scripts/cloudflare-agent-readiness.sh`.
- **Operador:** `scripts/cloudflare-agent-readiness.sh` (URL Rewrite, `Vary: Accept`, `Content-Type` Markdown, `Link` de home, `application/ai-catalog+json` + CORS; `--dry-run`, `--remove`, upsert idempotente) y `scripts/cloudflare-dns-aid.sh` opcional (`_index._agents` SVCB y `_catalog._agents` TXT); documentados en `docs/agent-readiness.md`.
- **Tests y CI:** `tests/agent-readiness.mjs` (fuente + `--built`: robots, skills/digests, ARD, WebMCP en VM, twins, links, workflow), helpers y aserciones en `tests/script-guards.mjs` y `scripts/check-production.mjs` (assets estáticos duros; borde/DNS tolerantes con `--require-agent-edge` / `--require-dns-aid`).
- **Pages:** `.github/workflows/deploy.yml` activa `include-hidden-files: true` para publicar `.well-known/*` y `.nojekyll`, y ejecuta los tests de agent readiness; `docs/cloudflare-security-headers.md` enlaza la nueva guía.

### Verificación y estado en vivo
- `npm run build` (289 twins Markdown), `npm test` completo en verde con `TMPDIR=/dev/shm/pw-tmp` (el `/tmp` del host estaba sin inodos libres), `node scripts/check-csp-hashes.mjs` OK (267 scripts inline), `node scripts/check-links-seo.js` sin issues internos.
- **Desplegado en producción** (PR #241 mergeado; deploy de GitHub Pages OK): `/.well-known/security.txt`, `agent-skills/index.json` + 3 `SKILL.md`, `ai-catalog.json`, `webmcp.js` y twins `.md` responden 200; scan de isitagentready.com: **Nivel 2 (Bot-Aware), 8/13** (`robotsTxt`, `sitemap`, `robotsTxtAiRules`, `contentSignals`, `agentSkills`, `webMcp`, `ard`, `dnsAid`).
- **DNS-AID/ARD publicados y verificados por DoH:** `_index._agents` SVCB `1 tooltician.com. alpn="h2,h3"` y `_catalog._agents` TXT `url=https://tooltician.com/.well-known/ai-catalog.json`. Cloudflare rechaza el SvcParamKey draft `well-known` (error 9012), por eso el SVCB va con `alpn` y el catálogo se descubre por TXT/Agentmap/HTML/well-known. Los scripts de operador ahora verifican tokens de cuenta vía acceso a la zona.
- **Puente temporal Workers Routes activo:** como los tokens disponibles (secret de GitHub Actions y OAuth local de Wrangler) no tienen `Transform Rules:Edit`, se desplegó `cloudflare/agent-edge/worker.js` + `cloudflare/agent-edge/wrangler.toml` con `scripts/cloudflare-agent-edge.sh` (rutas exactas `/` y `/.well-known/ai-catalog.json` + prefijos `/en/*`, `/es/*`, `/blog/*`; todas con `request_limit_fail_open=true` y `ctx.passThroughOnException()`, CSP preservado y fallback HTML). El scan subió a **Nivel 4 (Agent-Integrated), 10/13** (`linkHeaders` y `markdownNegotiation` pasan; ARD con media type correcto). `node scripts/check-production.mjs --require-agent-edge --require-dns-aid` pasa completo. Cuando exista token con `Zone:Read` + `Transform Rules:Edit`, retirar el Worker con `scripts/cloudflare-agent-edge.sh --remove` y aplicar `scripts/cloudflare-agent-readiness.sh`. DNSSEC queda como decisión de operador/registrador.

## 2026-12-20 — Auditoría de indexación (solo lectura) y cuota GSC

### Docs
- **`content-pilot-review.md` §9:** reporte de cobertura 534 indexadas / 65 sin indexar y clasificación de los 8 motivos. Único hallazgo accionable: 2 artículos del blog en «Descubierta sin indexar» (`/blog/python-a-rust-ai-publicist/` y EN; 200, index/follow, en sitemap) → pedir indexación al restablecerse la cuota de GSC. 404/5xx/403 restantes son rutas de repos ajenos o bloqueos intencionales.
- **Registro de cuota:** agotada la cuota diaria de solicitudes de indexación el 2026-12-20 (aceptada solo `/es/` tras las 5 guías + hub previas); no insistir hasta que se restablezca.

## 2026-12-20 — CTR orgánico: titles/metas de guías piloto y benchmark Python

### Changed
- **Blog benchmark (EN/ES):** title a pregunta medible («which is faster?» / «¿cuál es más rápido?») y descripción con el gancho del hallazgo («Newer isn't always faster» / «El más nuevo no siempre gana») + volumen de la prueba (14 cargas, 1.512 ejecuciones). La página EN acumuló 4.439 impresiones y 91 clics en la ventana medida.
- **Guía `pagina-web-estatica-cuando-conviene`:** title en pregunta («¿Qué es una página web estática y cuándo conviene?»), descripción con respuesta directa (rápida, segura, simple de mantener) y nueva apertura de definición + H2 «¿Qué es una página web estática?» para la query principal («que es una pagina web estatica», 65 imp.).
- **Guía `automatizar-reportes-excel-python`:** title con «guía» y descripción orientada a la intención (pipeline con validación y alertas).
- **`src/data/guides.ts`:** descripciones espejo del hub e índice actualizadas.

### Verificación
- `npm run check` sin errores, build 267 páginas, `npm test` completo en verde (279/279 fuente, 580/580 built); titles 59–64 caracteres, descriptions 129–138.

## 2026-12-20 — Batch 2: deploy, solicitud de indexación y ventana de medición

### Changed
- **Producción:** PR #236 mergeado (`d0e2a91`, deploy GitHub Pages OK a las 15:22 UTC); las 5 guías nuevas y el sitemap responden 200, la home ES muestra el strip de guías y las páginas de servicio enlazan sus guías.
- **Indexación:** solicitada en Search Console (sesión del operador) para las 5 URLs nuevas y el hub `/es/guias/` («Se ha solicitado la indexación»; las 5 guías quedan en cola prioritaria, el hub ya estaba indexado).
- **Protocolo (`content-pilot-review.md` §8):** fecha de deploy 2026-12-20 registrada, ventana de revisión del batch cierra 2027-02-18; precondición GSC marcada cumplida.

## 2026-12-20 — Footer: un solo enlace de Numismática

### Changed
- **Footer ES:** se retira el enlace separado «Glosario numismático» (`/es/numismatica/glosario/`); queda solo «Numismática» (`/es/numismatica/`), ya que el glosario es una página interna de esa sección y el hub lo enlaza en dos lugares. Guard en `tests/numismatica.mjs` verifica que el footer conserve un único enlace de la sección.

## 2026-12-20 — Home ES: el strip de guías por fin se renderiza

### Changed
- **`ResourcesSection` cableado en la home ES** (`src/pages/es/index.astro`, tras `ResultsBand`): el componente existía desde el Plan 032 pero ninguna página lo importaba — la home solo enlazaba el hub `/es/guias/` (ResultsBand + footer) y ninguna guía, ni siquiera las del piloto. El guard H-08 existente solo chequeaba el archivo fuente del componente, no su render. Ahora el strip muestra las **3 guías más recientes** de `guides.ts` (rotación automática al agregar; el hub lista todas) y el guard H-08b verifica render en fuente y en el HTML construido.

## 2026-12-20 — Herramienta GSC: chequeo de verificación de Search Console

### Added
- **`scripts/gsc-verify.mjs` (`npm run gsc:check`):** diagnóstico sin dependencias del estado de verificación de dominio —TXT `google-site-verification` en DNS público, archivo `google*.html` en vivo y `sitemap-index.xml`— con los pasos manuales siguientes. El modo `--apply` agrega el TXT vía API de Cloudflare de forma idempotente (sin efecto si ya existe) usando `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ZONE_ID` / `GSC_DNS_TXT_VALUE`. Verificado en vivo el 2026-12-20: el TXT ya existe en DNS y el HTML responde 200. Confirmado además en la sesión GSC del operador el mismo día: la propiedad `sc-domain:tooltician.com` ya está verificada (dashboard activo) y `sitemap-index.xml` ya estaba enviado desde el 2026-08-20 con estado Correcto — la nota "Search Console not yet verified" de este repo estaba desactualizada; corregida en `docs/tasks/content-pilot-review.md` §7–8. Ese mismo día se corrió la revisión del piloto vencida (ventana 2026-09-19 → 2026-12-18): automatizar reportes 110 imp. (posición 17,7, `keep`), página estática 262 imp. (posición 33,3, `keep`, prioridad title/CTR) y auditoría técnica 1 imp. (`fail` por el criterio; retiro del CTA pendiente de confirmación del operador por el nuevo rol de la guía en el clúster). Con esos datos y la medición por servicio (landings ES de 1–16 imp. en 91 días; tres servicios sin guía), se registraron las próximas piezas recomendadas como rows 16–20 en `docs/tasks/keyword-research-es.md` (precios de competencia → recolección recurrente; Excel vs. herramienta interna; facturación/cobranza → herramientas financieras; benchmark de blog parte 2; comparativa estática vs. WordPress condicional), con secuencia atada al cierre de la ventana del batch 2.

## 2026-12-20 — Guías: enlazado bidireccional servicio↔guía y protocolo de medición

### Changed
- **Páginas de servicio ES enlazan sus guías:** `ServicePage.astro` deriva las guías relacionadas desde `src/data/guides.ts` (por `serviceHref` contra la ruta canónica del servicio) y agrega la sección «Guías relacionadas»; la página bespoke de Higiene Técnica Web ES hace lo mismo con su propia ruta. Las páginas EN no muestran guías (son ES-only). Agregar una guía a `guides.ts` la publica automáticamente en su servicio.
- **Diferenciación de intención entre guías hermanas:** enlaces contextuales recíprocos con anclas descriptivas —auditoría ↔ checklist de diagnóstico y web lenta; automatizar reportes ↔ conciliaciones— para que cada URL tenga una intención primaria distinguible (rows 11–15 en `keyword-research-es.md`).

### Tests
- Guard H-08b en `tests/run.js`: fuente derivada desde `guides.ts` en ambos shells, ES enlaza sus guías y EN no enlaza guías ES; baseline del snapshot HTW regenerado (solo ES: +1 sección, +3 guías).

### Docs
- `content-pilot-review.md` §8: protocolo del batch 2 (precondición Search Console del operador, congelamiento de 60 días, métricas GA4 interim, regla anti-canibalización y tabla de cierre); revisión del piloto registrada como bloqueada por falta de verificación en el repo al 2026-12-20.

## 2026-12-20 — Guías evergreen B2B: cinco nuevas guías en /es/guias/

### Added
- **Cinco guías ES en `/es/guias/`** (no en el blog, que es el journal bilingüe de experimentos): `checklist-diagnostico-web`, `de-excel-a-python-conciliaciones`, `nocode-vs-python-integraciones`, `diagnosticar-web-lenta` y `errores-automatizacion-produccion`. Cada una con tabla o checklist escaneable, FAQ con JSON-LD, enlaces internos entre guías y CTA contextual a su servicio (Higiene Técnica Web o Automatización Python). Rutas registradas en `src/data/routes.ts` e índice `src/data/guides.ts`.
- **`src/components/GuideArticle.astro`:** shell compartido para las guías nuevas (hero, ArticleCta superior/inferior, FAQ, JSON-LD Article/FAQPage/BreadcrumbList y estilos de cuerpo: tablas, listas, checklist, callouts y código). Las tres guías originales conservan su shell por página.

### Changed
- **`ResourcesSection` (home):** el strip muestra las tres primeras guías del índice; el hub `/es/guias/` lista las ocho. Antes mapeaba todas (eran tres).
- **`AGENTS.md`:** documenta la separación guías (evergreen ES) vs. blog (journal bilingüe) y el nuevo shell compartido.

### Tests
- `tests/run.js`: H-08 cubre las ocho guías (índice, hub, CTAs y sitemap), H-12 acepta el shell compartido y verifica que `GuideArticle` estampe `serviceId` en ambas variantes, el guard de `serviceId` valida las cinco guías nuevas contra `service-registry.json` y el guard `enter-now` incluye `GuideArticle.astro`.
- Verificado: `npm run check`, `npm run build` (267 páginas), `npm test` completo, `check-csp-hashes.mjs` sin hashes nuevos requeridos y `test:links` con 0 issues internos.

## 2026-12-17 — Numismática: ficha de año con la respuesta primero (P2-2)

### Changed
- **Orden de la ficha:** el título ya no va seguido de la introducción genérica de la denominación. La tarjeta de veredicto abre la página y, para el tipo común, suma una fila de hechos clave (`.verdict-facts`): referencia UNC (CLP aproximado + USD original), acuñación con su fuente y número de variantes/KM. En las fichas con error CHIIE se añade el hecho «Acuñación · tipo común» bajo el veredicto dual. La introducción de la denominación se muestra después del veredicto y antes de la tabla de valores.
- En móvil, la fila de hechos se apila en una columna (sin texto bajo 12 px).

### Tests
- `tests/numismatica.mjs --built` comprueba el orden real en el HTML: `.verdict-facts` → introducción de la denominación → tabla de valores, con la referencia UNC y la acuñación presentes en los hechos, y el hecho de acuñación del tipo común en la ficha CHIIE.

## 2026-12-17 — Numismática: acuñaciones de Numista como catálogo secundario (cobertura 202/208)

### Added
- **118 acuñaciones desde Numista (API v3, consultada el 17-12-2026):** rellena filas `null` de 8 fichas de tipo: N.º 1866 `$1` KM 231 (19), N.º 2843 `$5` KM 232 (23), N.º 2842 `$10` KM 218.1 (1986), N.º 2756 `$10` KM 228.2 (22), N.º 2834 `$50` KM 219.2 (26), N.º 2302 `$100` KM 226.2 (9), N.º 2845 `$100` KM 236 (2018), N.º 2722 `$500` KM 235 (17). Solo se rellenan filas sin cifra: las de World Coins Catalog y del BCCh no se sobrescriben (2023 y `$100 2025` conservan su fuente original).
- **Procedencia por fila:** `MintageSourceId` admite `numista-<idDeTipo>`; `MINTAGE_SOURCES` incorpora `kind: 'catalogue' | 'official'` y `numistaMintageSourceMeta` genera la ficha de fuente (etiqueta «Numista · N.º …», enlace `https://en.numista.com/<id>`, fecha de consulta y granularidad). `isOfficialMintage` ahora solo devuelve `true` para fuentes del BCCh.
- **Notas de año (`mintageNote`):** 10 filas con cifra de Numista que cubre solo una variedad o ceca se muestran con nota visible: `$10 1986`, `$5 2001` (solo Santiago; Sudáfrica 29,1 M aparte), `$5 2002` (total Armat + Santiago), `$10 2014/2015` (total Países Bajos + Santiago), `$50 2008/2009/2010` (variedades de fecha estrecha; fecha ancha y CHIIE sin cifra), `$500 2002/2008` (fecha/marca grande; variante pequeña sin cifra).
- **Cobertura:** 202 de 208 fichas (97 %): 80 incluyen WCC, 118 Numista, 3 BCCh TA 106/2026 y 1 BCCh centenario 2025. Quedan 6 fichas sin ninguna cifra (2021–2022 de `$10`, `$50` y `$100`) y 8 filas tipo-año nulas (las 6 anteriores más una variante de `$1 1992` KM 216.2 y `$5 1992` KM 229, con la otra variante de 1992 ya cubierta por Numista).

### Changed
- **Fichas y denominaciones:** las celdas de acuñación muestran «Fuente: Numista · N.º …» y la nota de variedad/ceca cuando corresponde; la ficha añade una nota de «Acuñación de catálogo secundario — Numista (ficha del tipo N.º …)» aclarando que es colaborativa, no oficial y usada solo donde WCC no publica cifra. El texto para compartir incorpora la fuente (incluida Numista). Los gráficos de denominación reemplazan la marca por fila por una nota «Fuentes de acuñación del gráfico» que distingue WCC, catálogo secundario Numista y fuente oficial BCCh; la tabla inferior conserva la fuente por año y las notas de variedad.
- **Hub, buscador, rarezas y OG:** la cobertura y el texto del índice de rarezas citan World Coins Catalog, Numista y BCCh; el buscador añade la etiqueta «(Numista · N.º …)» al dato de acuñación; el índice de rarezas incluye `$500 2010` (3.000.000, Numista · N.º 2722) como mínimo de su denominación; las tarjetas OG marcan la fuente no-WCC (incluida Numista). `$500` pasa a mostrar los 18 años en su gráfico, sin lista de años sin dato.
- **Metodología (`#fuentes`):** nueva viñeta de Numista como catálogo secundario (consulta vía API pública v3, cifras no oficiales, notas de variedad/ceca y uso solo en años sin cifra en WCC); la cobertura se calcula de los datos (202 de 208; 80 WCC, 118 Numista y 4 BCCh). Se mantiene el aviso de que no reemplaza cifras de WCC.
- **Datos y documentación:** corregida la ceca de `$1 2015` de «Utrech» a «Utrecht» (la fila mantiene las referencias USD de Utrecht y toma 155.600.000 de Numista). `docs/numismatica.md` documenta la importación, las 8 fichas de tipo usadas, la coincidencia de 2023 con el BCCh, los 2 conflictos de solapamiento conservados como WCC (`$1 2012`: 160 vs 257 M; `$10 2010`: 375 vs 375,5 M), las 10 notas y el manejo de la clave fuera del repositorio.

### Tests
- `tests/numismatica.mjs` valida: 213 filas tipo-año (205 con cifra y 8 nulas), 202 fichas con acuñación (80 WCC, 118 Numista, 3 BCCh TA, 1 BCCh centenario), fuente válida para toda fila con cifra, prioridad BCCh/WCC sin sobrescritura, variantes mixtas de 1992, las 10 notas de variedad/ceca, `mintageSourceFor` para WCC/BCCh/Numista, fuente y nota visibles en fichas y tablas, `$500` completo (18/18), cobertura del hub, rarezas (`$500 2010`), buscador y metodología con las tres fuentes.

## 2026-12-17 — Numismática: acuñaciones oficiales del BCCh (2023) y procedencia por año

### Added
- **Tres acuñaciones oficiales del Banco Central de Chile (respuesta N.º 106/2026, Ley 20.285, 24-03-2026):** $10 2023 = 261.100.000; $50 2023 = 24.000.000; $500 2023 = 34.000.000. Son totales por denominación y año calendario, informados en millones de piezas con un decimal (±50.000), sin desglose de variantes ni ceca; consultados el 17-12-2026 en la copia archivada del documento (14-08-2026).
- **Registro de fuentes de acuñación (`MINTAGE_SOURCES`):** `'wcc'` (World Coins Catalog, por tipo), `'bcch-ta-106-2026'` (respuesta oficial) y `'bcch-centenario-2025'` (anuncio del 24-06-2025 de la moneda de $100 del centenario, 30 millones). Cada fuente guarda etiqueta, URL/copia archivada, fecha del documento, fecha de consulta, granularidad y nota de precisión.
- **Modelo con procedencia obligatoria:** `CoinYear` pasa a tipo discriminado: una acuñación no nula exige `mintageSource` válido y un `null` no admite fuente. Las 84 filas con cifra existentes quedaron explícitamente atribuidas (83 a World Coins Catalog y 1 al anuncio del centenario; con las 3 nuevas, 80 fichas incluyen WCC y 4 fuentes oficiales). Helpers `mintageSourceFor` e `isOfficialMintage`.

### Changed
- **Fichas de año:** la celda de acuñación oficial muestra «Fuente: BCCh · resp. 106/2026» (o «BCCh · centenario 2025»), con `data-mintage-source`; cuando la ficha usa fuente oficial añade una nota con granularidad, precisión, fecha del documento, consulta y enlace a la copia archivada. El resumen para compartir incluye la fuente de la acuñación; las sugerencias de «Otras acuñaciones bajas» también.
- **Páginas de denominación:** el gráfico marca las cifras oficiales con su etiqueta corta y añade una nota de fuente; la tabla por año indica «Fuente: BCCh · …»; la cobertura dice «fuente indicada por año». `$500` deja de estar vacío: muestra su único año con dato (2023) y lista los 17 años restantes sin dato en lugar de un gráfico vacío.
- **Hub, buscador y tarjetas OG:** la cobertura del hub (84 de 208 fichas, 40 %) cita World Coins Catalog o Banco Central de Chile según la ficha; el buscador añade «(BCCh · resp. 106/2026)» al dato de acuñación de los años oficiales; el índice de rarezas incluye `$500 2023` (34.000.000) y rotula la fuente de cada fila; las tarjetas OG marcan la acuñación oficial con su etiqueta corta.
- **Metodología (`#fuentes`):** nueva viñeta para la respuesta oficial del BCCh (Ley 20.285, totales por denominación/año, ±50.000, dato puntual no permanente, serie 1975–2022 no publicada como dataset abierto); la cobertura se calcula de los datos (84 de 208; 80 con WCC y 4 con fuente oficial: 3 de la respuesta y 1 del centenario). Aclara que la respuesta también registra $100 2023 y $50 2024 aún sin ficha en el catálogo y que la acuñación agregada no distingue variantes ni conmemorativas. No se cargó la proyección 2026.
- **Documentación (`docs/numismatica.md`):** procedencia, cobertura, límites de la fuente oficial y auditoría pendiente de Numista/Allnumis (Numista requeriría API key; no es independiente de WCC; Allnumis descartado).

### Tests
- `tests/numismatica.mjs` valida: fuente explícita obligatoria en todas las filas con acuñación (87 filas; 84 fichas: 80 WCC, 3 BCCh TA 106/2026, 1 BCCh centenario), valores exactos de 2023 y 2025, `mintageSourceFor`/`isOfficialMintage`, marcado y notas en fichas, gráfico/tabla de denominación, `$500` parcial, cobertura del hub, índice de rarezas, buscador y metodología.

## 2026-12-17 — Numismática: advertencia explícita sobre la metodología de los valores

### Changed
- **Metodología (`#fuentes` y `#valores`):** ahora declara que los valores en USD de World Coins Catalog son **estimaciones de un catálogo tercero**, que su fórmula, fuentes primarias y tamaño de muestra **no son públicos**, que el propio catálogo los describe como «una guía de comparación, no un precio de venta» y que **no son un promedio de ventas cerradas ni una cotización de compra en Chile**.
- **Fichas:** la nota del veredicto indica «estimación de catálogo de un tercero (metodología no pública), no un promedio de ventas cerradas ni una oferta de compra»; la nota de la tabla añade que son estimaciones del catálogo citado, no precios de venta ni ofertas de compra.
- **Hub, denominaciones, errores y glosario:** el hub aclara que no son precios de venta ni ofertas de compra; la tabla de denominación lo repite; el bloque CHIIE de errores y la definición de «valor referencial» del glosario se alinean con la misma advertencia.

### Tests
- `tests/numismatica.mjs --built` comprueba, con el texto plano renderizado, que las siete superficies (metodología, ficha CHIIE, ficha simple, hub, errores, denominación y glosario) contienen la advertencia de estimación de tercero con metodología no pública y que no es promedio de ventas ni oferta de compra.

## 2026-12-17 — Numismática: precios con precisión honesta

### Changed
- **CLP aproximado y redondeado:** nuevo `roundClpApprox` / `formatCLPApprox` (decenas < $1.000; centenas < $10.000; medios miles < $100.000; miles desde ahí). Se acabaron los montos con precisión falsa como `≈ $279` (desde US$ 0,27): ahora se muestra **`≈ $280`** junto al valor original de la fuente **`US$ 0,27`** (`formatUSDRef`). Ejemplos: CHIIE 2008 → `≈ $16.500`, `≈ $14.500`, `≈ $9.900`; CHIIE 2009 → `≈ $57.500`, `≈ $50.500`; común 2008 → `≈ $280`; común 2009 → `≈ $4.200`.
- **USD + CLP juntos:** la tabla de valores de las fichas muestra el monto CLP redondeado y, debajo, el valor en USD de la fuente; la tarjeta de veredicto (tipo común y CHIIE), el buscador del hub, la tabla de denominación, la página de errores y las tarjetas OG usan los nuevos helpers. El resumen para compartir y el FAQ JSON-LD citan los CLP redondeados.
- **Fechas derivadas de constantes:** `PRICE_CONSULTED_LABEL` («16 de diciembre de 2026») y `PRICE_NEXT_REVIEW_LABEL` («diciembre de 2027») reemplazan el texto duplicado en metodología. El hub, las fichas, los errores y la metodología muestran consulta y próxima revisión; la metodología explica el redondeo por magnitud, el tipo de cambio referencial fijo (1 USD = $1.032 CLP) y que el monto en USD es el dato de la fuente.

### Tests
- `tests/numismatica.mjs` (fuente + build) valida los helpers de redondeo/formato USD, la ausencia de fechas hardcodeadas en metodología, los nuevos valores CHIIE en fichas y errores, la presencia de USD junto al CLP en tabla y buscador, el resumen para compartir y que no queden montos exactos previos (p. ej. `$14.541`).

## 2026-12-17 — Numismática: rendimiento de imágenes y tarjetas OG propias

### Added
- **Miniaturas ligeras para la tabla de fichas por año:** `scripts/build-numismatica-thumbs.mjs` (`npm run photos:thumbs`) genera 83 pares AVIF/WebP de 160 px en `public/images/numismatica/thumbs/` (2–5 KB por archivo, antes se servían originales de 14–118 KB). La tabla de `[denominacion]/` usa `<picture>` con AVIF/WebP, `width="72" height="48"` y `decoding="async"`.
- **Fotos de errores responsivas:** el mismo script genera variantes 480w/800w AVIF/WebP en `public/images/numismatica/errores/resp/`; la página de errores usa `srcset` + `sizes="(max-width: 720px) 92vw, 560px"` manteniendo los originales como candidato mayor.
- **Tarjetas OG propias por página:** endpoint estático `src/pages/og/numismatica/[slug].jpg.ts` que genera en build 220 JPEG 1200×630 (<150 KB, ~14 MB en `dist/og/numismatica/`): hub, 5 secciones, 6 denominaciones y las 208 fichas de año. Cada tarjeta lleva título, nivel/referencias o contexto, placa con la moneda (foto de año verificada, variante CHIIE o foto de tipo) y la edición. `BaseLayout` acepta `ogImageAlt` y `ogImageType`; las páginas de numismática pasan su JPEG y un alt descriptivo, mientras el resto del sitio conserva la tarjeta PNG genérica.

### Measured (mobile 390×844, carga inicial + scroll completo)
- `/100-pesos/`: **829 KB → 257 KB** (−69 %); imágenes 738 KB → 167 KB; miniaturas de 2–5 KB en AVIF.
- `/1-peso/`: **642 KB → 279 KB** (−57 %); la carga inicial no cambia (~215–247 KB).
- `/errores/`: **835 KB → 379 KB** tras scroll completo (−55 %) y **259 KB → 173 KB** en carga inicial; las fotos de Wikimedia pasan a servirse en AVIF 480w en móvil.
- Las tarjetas OG pesan ~58–67 KB cada una y se sirven con `Cache-Control: immutable`.

### Tests
- `tests/numismatica.mjs` (fuente + build) comprueba miniaturas ≤160 px por cada foto de año, variantes responsivas 480/800 de errores con sus dimensiones, uso de `thumbs/` en la tabla (sin originales), 220 OG JPEG existentes con 1200×630 y <150 KB, `og:image`/`og:image:type`/`og:image:alt`/`twitter:image` por página y que las páginas fuera de numismática conservan la tarjeta PNG.

## 2026-12-17 — Numismática: accesibilidad, legibilidad y objetivos táctiles

### Changed
- **Piso tipográfico de 12 px:** todas las declaraciones `font-size` menores a `0.75rem` en las páginas de numismática, `NumismaticaIdentifier`, `NumismaticaSectionNav` y `Navbar` se elevaron a `0.75rem` (43 declaraciones). También suben `.section-eyebrow`, `.badge` y `.footer__tagline` globales. El hub, errores, glosario, fichas y demás plantillas quedan sin texto visible bajo 12 px (medido en navegador: 0 elementos).
- **Switch de idioma:** las 8 plantillas de numismática (sección solo en español) pasan `hideLangSwitch` al `Navbar` y ya no muestran un botón «EN» que salía a la portada inglesa. Globalmente el `aria-label` incluye la etiqueta visible (`EN — Cambiar a inglés` / `ES — Cambiar a español`) para cumplir *label in name* (axe deja de marcar `label-content-name-mismatch` en todo el sitio). La etiqueta de marca del navbar se oculta bajo 1100 px para no comprimir el menú.
- **Jerarquía en `/identificar/`:** se añade `<h2>Cómo confirmar el tipo</h2>` antes de las tarjetas de consejos, corrigiendo el salto h1→h3 (`heading-order`).
- **Objetivos táctiles:** subnav, chips de errores/glosario, botones «Compartir resumen», enlaces de años vecinos, enlaces del footer (44×44 mín.), toggle de menú, skip link, botón de idioma y filas del gráfico de acuñación (40 px) amplían su área interactiva.
- **Imágenes de errores:** nuevo `errorPhotoDimensions` en `src/data/numismatica.ts`; las 18 fotos de Wikimedia llevan `width`/`height` nativos (verificados contra el WebP) y `decoding="async"`, evitando saltos de layout.
- **Identificador:** el botón de lista completa expone `aria-controls` hacia el `id` de la lista y `aria-expanded`.

### Verified
- axe-core (WCAG 2.0/2.1/2.2 A/AA + best-practice) sobre 9 plantillas: **0 violaciones** (antes: `label-content-name-mismatch` en todas y `heading-order` en identificar; `empty-table-header` ya corregido).
- Sin overflow horizontal en 320, 360, 390, 768, 820 y 1024 px.
- Objetivos táctiles restantes bajo 44 px son solo enlaces inline dentro de texto (excepción WCAG).

### Tests
- `tests/numismatica.mjs` (fuente + build) añade: dimensiones de fotos de error vs archivo, ausencia de `font-size` < 0.75rem en estilos de la sección/nav, `hideLangSwitch` en las 8 plantillas y switch global con etiqueta visible, `h2` en identificar, `aria-controls`/`aria-expanded` del identificador, `width`/`height` en imágenes de errores y áreas táctiles de 44 px.

## 2026-12-17 — Numismática: navegación estable, identificador compacto e índice de errores

### Added
- **Subnav fija de sección** (`NumismaticaSectionNav.astro` + `src/data/numismaticaNav.ts`): las 8 plantillas de numismática comparten ahora el mismo ítem principal («Numismática») y una barra fija bajo el navbar con las seis secciones (`Catálogo`, `Identificar`, `Errores`, `Conservación`, `Glosario`, `Metodología`) y `aria-current="page"`. Desaparecen los `navItems` distintos por página. La subnav reserva su franja con `main { padding-top: 44px }` y compensa los anclajes (`scroll-margin-top` con la altura de subnav).
- **Índice persistente en errores:** los chips de casos y secciones salen del hero a una barra `position: sticky` justo bajo la subnav, en una sola fila con scroll horizontal en pantallas estrechas; en escritorio (≥1024 px) caben los 10 chips. Los anclas de casos y subsecciones compensan la barra fija.
- **Identificador más útil:** `/identificar/` arranca plegado (la página móvil pasa de ~6.600 px a ~2.900 px), con botón «Ver los 24 tipos» / «Ocultar lista» y «Limpiar filtros». Cada resultado enlaza a la ficha exacta del tipo (`/es/numismatica/1-peso/#3381-1-peso`); las tarjetas de tipo en la página de denominación llevan `id` y resaltado `:target`.

### Changed
- El identificador deja de mostrar 24 tarjetas antes de filtrar en `/identificar/` y en el hub; el fallback sin JS sigue mostrando la lista completa y enlazando a cada tipo.

### Tests
- `tests/numismatica.mjs` (fuente + build) comprueba: subnav compartida con seis enlaces y un solo activo por plantilla, navbar principal consistente, página de errores con barra sticky y anclas, identificador plegado con toggle y enlaces a anclas existentes.

## 2026-12-17 — Numismática: veredicto dual para la variante CHIIE ($50 2008 y 2009)

### Added
- Valores propios de la variedad «CHIIE» (KM 219.3) en `src/data/numismatica.ts` (`chiieValues`): 2008 UNC US$15,94 / XF US$14,03 / VF US$9,63; 2009 UNC US$55,68 / XF US$49,00 / VF sin dato; acuñación `null` (la fuente no la publica). Fuente: World Coins Catalog, ficha `6853-50-pesos-error-chiie` (consultada 2026-12-16). Se añade `valueTierFromUsd` reutilizable.
- Las fichas `/50-pesos/2008/` y `/50-pesos/2009/` muestran un **veredicto dual** («¿Tu moneda dice CHILE o CHIIE?»): tipo común (De interés menor en 2008 / Pieza escasa en 2009) y variante CHIIE (**Pieza escasa o con variante valiosa**), con referencias UNC/XF/VF en CLP, enlace a la ficha de la fuente y aviso de que la tabla inferior corresponde solo al tipo común.
- Resumen de compartir y FAQ JSON-LD específicos para esos años, nombrando ambas variantes y sus referencias.
- La ficha de errores (`#chiie`) publica las referencias de catálogo 2008/2009; metodología documenta la fuente y la ausencia de acuñación de la variedad.
- El buscador del hub marca las fichas de $50 2008/2009 como «Tipo común: …» y añade la pista de revisar la variante CHIIE (veredicto y tarjetas).

### Fixed
- La foto de ejemplo CHIIE deja de ampliarse a ~1044 px: `CoinPhoto` recibe `maxWidth={520}` y la figura se limita a 560 px. Título, H1 y meta description de 2008/2009 mencionan la variante CHIIE.

### Tests
- `tests/numismatica.mjs` (fuente + build) valida valores CHIIE, niveles, veredicto dual en 2008 y 2009, referencias CLP, resumen para compartir, foto acotada, página de errores, marcas del buscador y que las fichas sin CHIIE conservan el veredicto simple.

## 2026-12-17 — Numismática: buscador dependiente con estado en URL

### Changed
- El selector de año del buscador del hub ahora se recalcula según la denominación elegida (`refreshYearOptions`): ya no se pueden elegir combinaciones sin ficha. Si el año seleccionado deja de existir al cambiar de denominación, vuelve a «Todos» y se muestran las fichas de esa denominación.
- El estado del buscador se sincroniza con la URL mediante `history.replaceState` (`?denominacion=1-peso&anio=2011`): se puede compartir/recargar el veredicto o los resultados; al cargar se validan los parámetros y se limpian los inválidos. Sin selección, la URL vuelve a quedar limpia.
- El botón «Ver veredicto» queda deshabilitado mientras no haya denominación ni año seleccionados.
- Al filtrar solo por denominación se añade el enlace «Ver todas las fichas de $X (N)» hacia el catálogo de la denominación; el contador indica que se muestran 6 y sugiere año o catálogo completo.

### Tests
- `tests/numismatica.mjs --built` comprueba el contenedor `#finder-more` y las capacidades del script desplegado (años dependientes, `URLSearchParams`/`replaceState`, CTA deshabilitado, enlace «Ver todas las fichas»).

## 2026-12-17 — Numismática: tabla de valores de la ficha en tarjetas móviles

### Changed
- La tabla de valores por variante/grado de las fichas de año (`[denominacion]/[anio]/`) se convierte en **tarjetas apiladas con etiquetas** (`data-label` + `::before`) por debajo de 768 px: sin scroll horizontal oculto, sin columnas cortadas y sin que el botón «volver arriba» tape una zona con scroll. En escritorio conserva la tabla de 6 columnas.
- La tabla gana semántica y accesibilidad: `<caption>` descriptivo, `<th scope="col">` en las seis columnas, `<th scope="row">` para la variante y estilos propios (`.fiche-table`).
- Verificado a 320, 360, 390, 414, 768, 769, 900 y 1440 px sin overflow de documento ni de contenedor.

### Tests
- `tests/numismatica.mjs` (fuente + build) comprueba el cambio a tarjetas, el `caption`, los `scope` y los `data-label` de las celdas.

## 2026-12-17 — Numismática: segunda auditoría estricta de fotos por año

### Fixed
- Revisadas una a una las **125 fotos por año** restantes leyendo el año grabado en la propia moneda; retiradas **42** que no lo cumplían y quedan **83 fotos verificadas** (125 fichas usan la foto de su tipo).
- **Año equivocado (6):** `10-pesos-1989` mostraba 1981 (caso reportado), `10-pesos-1991` mostraba 1993, `10-pesos-1999` mostraba 1990, `100-pesos-2013` mostraba 2014, `5-pesos-1989` mostraba 1981 y `500-pesos-2018` mostraba 2008.
- **Año no visible o ilegible (35):** fotos de anverso sin fecha o con año lavado (p. ej. todas las de `500-pesos` salvo 2002, 2008 y 2021; varias de `$1`, `$10`, `$50` y `$100`). Dos anversos mostraban «11-IX 1973» como motivo, no como año de acuñación (`5-pesos-1984`, `10-pesos-1984`).
- **Marca de agua:** retirada `5-pesos-1992` (año correcto, pero con marca AllNumis visible).
- Aplicado el criterio estricto: la moneda debe ser un único ejemplar y el año grabado en ella debe ser legible y coincidir con la ficha. Se actualizan metodología, `docs/numismatica.md`, archivos AVIF/WebP, mapas de datos (fotos, fuentes, dimensiones) y tests de regresión.
- También revisadas las **25 fotos de tipo** (año del ejemplar vs `typePhotoYears`), las 4 fotos estáticas y las 20 fotos de errores: sin discrepancias de año/leyenda.

## 2026-12-17 — Numismática: resiliencia sin JavaScript

### Fixed
- El contenido con `.reveal` ya no queda invisible sin JavaScript: ahora es visible por defecto y la animación solo se activa cuando `reveal-init.js` añade `.has-js` en `<head>` (script externo, sin cambios de CSP). Si `IntersectionObserver` no existe o `site-layout.js` no alcanza a inicializar, todo se revela igualmente. Se añade regla `@media print` para que las secciones no desaparezcan al imprimir.
- El buscador del hub ya no es un formulario muerto sin JS: se marcan como `data-js-only` el formulario, el contador y el escenario dinámico; sin JS se ocultan y aparece un fallback estático con enlaces a las seis denominaciones, errores y conservación.
- `NumismaticaIdentifier` oculta sus filtros y estado sin JS y muestra una nota + la lista completa de tipos como directorio estático (en hub e `/identificar/`).
- El botón «Compartir resumen» de las fichas se oculta sin JS y se reemplaza por una indicación de copiar la URL.

### Tests
- `tests/numismatica.mjs` comprueba en fuente y build: CSS de reveal con default visible y `@media print`, carga de `reveal-init.js` en `<head>`, fallback de `site-layout.js`, atributos `data-js-only`/`data-nojs` y fallbacks estáticos del buscador, identificador y compartir.

## 2026-12-17 — Numismática: cobertura de acuñación honesta

### Changed
- El hub publica la cobertura real de acuñación (**81 de 208 fichas, 39 %**), y cada tarjeta de denominación indica cuántas fichas tienen cifra publicada (o que la fuente no publica ninguna, como en `$500`). La metodología detalla la cobertura por denominación.
- Los gráficos de acuñación por denominación muestran **solo años con dato publicado**; los años faltantes se listan aparte bajo «Sin dato en la fuente». `$500` ya no muestra 18 barras vacías: despliega un estado explicativo (`chart-empty`).
- El índice de rarezas del hub ahora elige **el año de menor acuñación conocida de cada denominación** (5 filas con dato) y añade una fila no rankeada para `$500` («Sin dato»), en lugar de mezclar seis filas globales que excluían $1, $100 y $500. Título, lead y nota se corrigieron para decir exactamente qué compara.
- Periodo visible (`1975–2025`), estadística del hero y opciones del selector de año del buscador se derivan del catálogo real (`min`/`max` y años únicos con ficha), no de `new Date().getFullYear()`. Se elimina el año 2026 sin fichas.
- Fichas sin acuñación: título, H1, meta description y resumen para compartir dejan de prometer «acuñación» y añaden una nota explícita bajo la tabla. Se añade `scope="col"` y encabezado accesible a la tabla de denominación (corrige `empty-table-header`).

### Tests
- `tests/numismatica.mjs` (fuente + build) verifica ahora: opciones de año del buscador = años reales del catálogo; periodo y cobertura visibles; `$500` sin `chart-row` y con estado vacío; `$100` con solo sus años con dato y lista de faltantes; rareza con una fila por denominación con dato + fila `$500`; ficha sin acuñación con H1/descripción honestos.

## 2026-12-17 — Numismática: auditoría de fotografías por año

### Removed
- Retiradas **72 de las 197 fotografías por año** tras revisión visual individual: monedas de año, denominación o país equivocados (p. ej. `$1` 2011 mostraba 1933; `$1` 2005 mostraba Uruguay; `$5` 1986 mostraba 1982; `$500` 2022 y `$10` 2022 mostraban álbumes), placeholders, lotes de varias monedas, billetes, cápsulas/etiquetas, pegatinas de bandera, marcas de agua y originales ilegibles. Las fichas afectadas vuelven a mostrar la fotografía de referencia de su tipo. Se eliminan también sus AVIF/WebP de `public/images/numismatica/anos/` y sus fuentes del mapa de datos.
- Las **125 fotografías restantes de la primera pasada** usan ahora sus dimensiones nativas reales (`yearPhotoDimensions`) y un ancho máximo de visualización para no ampliar originales pequeños ni provocar saltos de layout; la metodología explica el criterio de ejemplar único verificado. (Superado por la segunda auditoría estricta del mismo día, que retiró 42 adicionales y dejó 83; ver entrada superior).

## 2026-12-16 — Numismática de Chile (`/es/numismatica/`)

### Added
- Monolingual-ES numismatics section: hub with year search + visual identifier, denomination pages, one fiche per year/denomination (~190 entries), errors & false errors (incl. $50 “CHIIE”), conservation guide, and a methodology page with dated, sourced reference values.
- Catalog as single source of truth in `src/data/numismatica.ts` (mintages, variants, specs, photo credits); route groups generated from it and registered in `src/data/routes.ts`.
- Locally licensed photos (Wikimedia Commons, CC0/CC BY) under `public/images/numismatica/`; schematic discs where no licensed photo exists, each linking the external reference photo.
- Per-type photographs (obverse + reverse) for all 24 types plus the CHIIE variety, served as AVIF with WebP fallback via `CoinPhoto`; all photo credits centralized on the methodology page.
- Type photos now cut out onto white plates (transparent AVIF/WebP) instead of black backgrounds; each fiche labels the year of the photographed specimen. Hub finder replaced with denomination + year selects and a Buscar button that navigates to the exact fiche.
- Hub finder cleanup: removed the 208-chip wall; filtered results now render as photo cards (or the instant verdict on exact denom+year match), and the section stays compact until the user filters.
- Growth pass: instant verdict card in the hub finder (photo, value tier, mintage, UNC reference and ficha CTA, no navigation needed), a "Compartir resumen" button on every year fiche (Web Share API with clipboard fallback, text includes URL), and "Otras acuñaciones bajas" internal links on each ficha.
- Specific-year photographs for 197 of 208 fichas (sourced via image search from numismatic catalogues and marketplaces, mismatches audited out), shown on each year fiche and as thumbnails in the denomination year table.
- `tests/numismatica.mjs` invariants wired into `npm test` (source + built modes); footer link (ES).

### Fixed
- Rebuilt all 25 per-type coin photo pairs from clean Foronum originals via `scripts/sync-numismatica-photos.mjs` (`npm run photos:sync`): removed dark/blocky alpha halos and codec noise, inpainted the red inspection ellipse from the CHIIE photo (lettering preserved), and added `npm run photos:check` to `npm test`. Low-resolution 2025 $100 photo is no longer upscaled.

### Added (glossary)
- Numismatic glossary at `/es/numismatica/glosario/` with grade equivalences (UNC, AU, XF/EF, VF, F, VG, FDC, Proof) and coin terms (anverso, reverso, canto, ceca, módulo, acuñación, variante, error, desgaste, pátina, limpieza, KM, valor referencial), plus `GlossaryRef` links on abbreviations across the hub, conservation guide, methodology, denomination and year pages; `DefinedTermSet` JSON-LD, footer/nav entry, route registry and tests. Corrected conservation grade labels (XF/EF no longer labelled “casi sin circular”; Proof separated from UNC).

### Added (errors expansion)
- Expanded `/es/numismatica/errores/` from 6 to 20 documented real error types (CHIIE, $100 2006 legend, descentrado, núcleo descentrado, huevo frito, cospel equivocado, canto/collar, doble cuño DDO/DDR, doble acuñación, reverso rotado, cuño roto, cospel fisurado, cuño obstruido, acuñación débil, struck-through, brockage, mula, uniface, cospel recortado, marca de ceca) and 7 false errors (desgaste, rebote, limpieza, golpes, corrosión, pátina, falsificación), with 8 credited photos (CHIIE + seven Wikimedia Commons CC BY-SA 4.0 images by Jespinos), media cards, press sources for Chile cases, photo credits on metodología, and expanded tests.
- Second photo pass: added `die-cap` (tapa de cuño) as 21st real error type and 11 clearly labelled illustrative photos (Wikimedia Commons, various free licenses) for descentrado, huevo frito, cospel equivocado, canto/broadstrike, cuño roto, doble acuñación, cospel partido, brockage, mula (2 views) and die cap — 19 photos across 14 photo-backed cases; captions carry an “Ejemplo ilustrativo · no es moneda chilena” badge and full credits.
- Photo-permission pass: errors page now states that cases without a licensed photo link to their original source and adds a “Fotos con permiso” callout to the hub corrections form; the hub form accepts “Fotografía de un error (con autorización)” and asks senders to confirm authorship/permission. Added `docs/numismatica-permisos-fotos.md` with the permission-request template and checklist; no press/social photos were copied.

## 2026-12-07 — Remote Fit Report proposal and analytics policy repair

### Added
- Bilingual, noindex Remote Fit Report pilot pages at `/en/remote-fit-report/` and `/es/remote-fit-report/`. They explain the support and administrative-operations pilot, show the coverage-first Tally intake, and keep payment disabled.
- Source and browser checks for proposal routes, privacy boundaries, language switching, mobile layout, and FAQ behavior.

### Changed
- Disabled Google Signals and ad-personalization signals in both GA4 bootstraps; pinned the resulting CSP hash and limited the newly observed collection hosts to the Tooltician site path rule.
- Removed the unsupported `web-share` Permissions-Policy entry. The Cloudflare updater now reconciles that header with CSP while preserving unrelated response headers.
- CSP hash validation skips built HTML pages with no executable inline scripts and still checks every executable inline script.

### Verified (manual, outside the repo)

- The owner applied the CSP and Permissions-Policy rules in Cloudflare on 2026-12-07 and the public routes passed checks after cache purge. This dashboard state remains external to Git.

## 2026-09-23 — Content/measurement refresh (plans 024–041)

### Added
- i18n route registry (`src/data/routes.ts`) + sitemap hreflang normalization.
- Staged pricing (diagnostic/build/retainer) across home, services, and intake.
- Accessible CTAs (`ArticleCta`, unique service CTA names) and per-field intake errors.
- Case-study evidence model (`caseStudies.ts`: role/date/CTA) + thematic work H2 groups.
- Root x-default landing (stored-preference-only redirect) with WebSite/Organization schema.
- Guides hub (`/es/guias/`) + internal linking + contextual CTAs.
- Structured-data parity via shared `jsonld.ts` builders.
- Real EN/ES résumés wired per locale (placeholder retired).
- Analytics coverage (home service cards, guide CTAs, funnel suites).

### Removed
- Orphan components `ProofSection.astro` and `ServiceSpotlight.astro` (plan 041).

## 2026-09-20 — Analytics remediation #1

### Added
- `public/assets/js/analytics-guard.js` + `tests/analytics-guard.mjs`: GA4 is disabled (`ga-disable-<ID>`) outside `tooltician.com`/`www.tooltician.com` and on `file:`, so dev/preview no longer pollute the production property. Inline GA4 stub (and its CSP hash) untouched.
- Privacy notice (ES/EN) mentions Cloudflare Web Analytics.

### Changed
- `docs/cloudflare-security-headers.md`: documented path-scoped CSP rules (tooltician-site, chile-hub) that allow Cloudflare Web Analytics without widening the host-wide policy that also covers `/polla/`.

### Pending (manual, outside the repo)
- Create the two path-scoped Cloudflare Transform Rules and exclude `/polla/*` in Cloudflare Web Analytics (see the doc above).

## 2026-08-21 — Plan 006: GA4 migration (G-2HK4GHK7GR)

### Added
- GA4 direct (`gtag.js`, `G-2HK4GHK7GR`) in `src/layouts/BaseLayout.astro`:
  synchronous inline bootstrap (`window.dataLayer`/`window.gtag`/`gtag('js')`/`gtag('config', {cookie_expires: 60*60*24*395})` via `define:vars={{ga4Id}}` from `PUBLIC_GA4_MEASUREMENT_ID`) **before** async `https://www.googletagmanager.com/gtag/js`. Retains Ahrefs (`analytics.ahrefs.com`) 30–60d. CSP updated with `sha256-` (recalculated after cookie_expires) and GA4 hosts (`googletagmanager.com`, `google-analytics.com`, `region1`). `track.js` now maps `ttTrack({location,label,status})` → `gtag('event', name, {tt_location, tt_label, tt_status})` with no `dataLayer.push` duplication. Privacy/Cookie docs updated for GA4 cookies `_ga/_ga_*` (395 days ≈13 months, 34128000s). See `plans/archive/006-plausible-to-ga4-migration.md` and `docs/cloudflare-security-headers.md`.

### Removed
- Plausible (`https://plausible.io`) stub and script removed from `BaseLayout.astro`; `track.js` no longer forwards to `window.plausible`; docs updated. Cloudflare CSP no longer allows `plausible.io` (remove after GA4 validation).

### Pending (manual, outside the repo)
- Set `PUBLIC_GA4_MEASUREMENT_ID=G-2HK4GHK7GR` in CI/build env (`.env` already present locally, gitignored). Until Cloudflare CSP (§5 with new `sha256-`) is applied, GA4 inline stub is blocked in production.
- GA4: create custom dimensions `tt_location`, `tt_label`, `tt_status` (event-scoped) and mark `cta_book_call`/`form_submit_success` as conversions.
- `TS-002`: confirmed the sitemap (`astro.config.mjs`) needed no code changes — `https://tooltician.com/sitemap-index.xml` already covers `en`/`es` alternates correctly. Verifying domain ownership in Google Search Console (DNS TXT record) and submitting the sitemap are manual steps in the user's DNS/Google account, outside the repo.

## 2026-06-30

### Added
- Connected Plausible (cookieless event analytics) in `BaseLayout.astro`:
  the `https://plausible.io/js/script.js` snippet with `data-domain="tooltician.com"`
  plus a queue stub so `track.js`'s existing `window.plausible` forwarding
  (no-op until now) starts reaching a real panel. `TS-001` in
  `docs/tasks/tooltician-strategy-execution-plan.md`. **Superseded 2026-08-21 by GA4 (Plan 006).**

### Pending (manual, outside the repo)
- Create/verify the `tooltician.com` site at plausible.io. **Cancelled — migrated to GA4.**
- Apply the updated Cloudflare CSP (`docs/cloudflare-security-headers.md`
  now allows `https://plausible.io` in `script-src`/`connect-src`) — until
  this is set in Cloudflare, the script is blocked in production. **Replaced by GA4 CSP (§5 with sha256).**
- `TS-002`: confirmed the sitemap (`astro.config.mjs`) needed no code
  changes — `https://tooltician.com/sitemap-index.xml` already covers
  `en`/`es` alternates correctly. Verifying domain ownership in Google
  Search Console (DNS TXT record) and submitting the sitemap are manual
  steps in the user's DNS/Google account, outside the repo.

## 2026-05-29

### Added
- `IntakeForm.astro` — a reusable, lead-qualifying contact form (Formspree)
  with name, email, site URL, goal, budget band, timeline, and brief. Replaces
  the previous mailto / generic-form split across the home page and both Web
  Technical Hygiene landings, in `EN` and `ES`.
- `ResultsBand.astro` — a high-contrast band consolidating verifiable
  quantified proof (0 outages / 14 months, 100+ SKUs, A+ security headers,
  PyPI packages), inserted on both home pages after the hero. Honest stand-in
  for testimonials until the first named client case exists (HTW-B04).
- Vendor-agnostic conversion instrumentation (`track.js` + `intake-form.js`):
  `[data-track]` clicks on primary CTAs and `form_start` /
  `form_submit_success` / `form_submit_error` events. Forwards to
  `window.plausible` and `dataLayer` when present; no-op otherwise.
- Concrete per-service deliverable line ("Deliverable:" / "Entregable:") on
  every card in `ServicesSection`, anchoring perceived value to a tangible
  outcome.

### Changed
- Web Technical Hygiene landings (`ES`/`EN`): all prefilled-mailto brief CTAs
  now scroll to the in-page intake form (lower friction, qualified capture,
  tracked events). The generic footer email link is unchanged.

## 2025-10-16

### Changed
- Consolidated the English-language entry point under `/en/` and replaced the
  legacy `/english/` folder with a zero-delay redirect to preserve existing
  inbound links.
- Added hreflang annotations to the `/english/` redirect shell so search bots
  discover the canonical `/en/` and `/es/` destinations without duplication.

## 2025-10-15

### Removed
- Retired legacy HTML redirect shells (`index-spa.html`, `english/english.html`, `edutecno/edu-index.html`, `edutecno/PC2/*`).
  Update bookmarks and inbound links to the canonical destinations at `/es/`, `/en/` y `/projects/edutecno/pc2/` to avoid 404 responses.
