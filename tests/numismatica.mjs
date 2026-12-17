#!/usr/bin/env node
/**
 * Numismática de Chile — catálogo invariants.
 * Run: node tests/numismatica.mjs           (source/data checks)
 * Run: node tests/numismatica.mjs --built   (source + dist output checks)
 */

import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import sharp from 'sharp';

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const BUILT = process.argv.includes('--built');

let passed = 0;
let failed = 0;
const failures = [];

function assert(name, condition, detail = '') {
  if (condition) {
    console.log(`  ✓  ${name}`);
    passed++;
  } else {
    console.log(`  ✗  ${name}${detail ? '\n       → ' + detail : ''}`);
    failed++;
    failures.push(name);
  }
}

function read(relPath) {
  const abs = join(ROOT, relPath);
  return existsSync(abs) ? readFileSync(abs, 'utf8') : null;
}

const data = await import(join(ROOT, 'src/data/numismatica.ts'));

const {
  denominations,
  coinYearEntries,
  coinErrors,
  photos,
  typePhotos,
  typePhotoYears,
  yearPhotos,
  yearPhotoSources,
  yearPhotoDimensions,
  numismaticaRouteGroups,
} = data;
const realErrors = coinErrors.filter((e) => e.kind === 'acuñación');
const falseErrors = coinErrors.filter((e) => e.kind === 'no-es-error');
const errorPhotos = coinErrors.flatMap((e) => e.photos ?? []);
const totalErrorPhotos = errorPhotos.length + coinErrors.filter((e) => e.coinPhoto).length;
const groupPaths = new Set(numismaticaRouteGroups.map((g) => g.paths.es));

// ─── Data model ─────────────────────────────────────────────────────────────

console.log('\n── Numismática: catálogo');
assert(
  'six denominations 1/5/10/50/100/500',
  JSON.stringify(denominations.map((d) => d.value)) === JSON.stringify([1, 5, 10, 50, 100, 500]),
  `got ${denominations.map((d) => d.value).join(',')}`,
);

assert(
  'every denomination has types with years in 1975..2026',
  denominations.every(
    (d) =>
      d.types.length >= 1 &&
      d.types.every(
        (t) =>
          t.years.length >= 1 &&
          t.years.every((y) => y.year >= 1975 && y.year <= 2026 && (y.mintage === null || y.mintage > 0)),
      ),
  ),
);

const entries = coinYearEntries();
assert('year entries exceed 150 (full modern catalog)', entries.length > 150, `got ${entries.length}`);

assert(
  'year entries are unique per denomination-year',
  new Set(entries.map((e) => `${e.denomination.slug}-${e.year}`)).size === entries.length,
);

const find = (slug, year) => entries.find((e) => e.denomination.slug === slug && e.year === year);
assert('$50 2008 entry exists (CHIIE year)', !!find('50-pesos', 2008));
assert('$100 2025 commemorative entry exists', !!find('100-pesos', 2025));

const centennial = find('100-pesos', 2025);
assert(
  '$100 2025 mintage is the announced 30,000,000',
  centennial?.years.some((y) => y.mintage === 30000000),
  centennial ? JSON.stringify(centennial.years) : 'entry missing',
);

assert(
  'CHIIE error is documented',
  coinErrors.some((e) => e.anchor === 'chiie' && e.detail.includes('CHIIE')),
);

assert(
  'error catalog covers at least 20 real error types and 7 false errors',
  realErrors.length >= 20 && falseErrors.length >= 7,
  `real ${realErrors.length}, false ${falseErrors.length}`,
);

assert(
  'error photo galleries have >= 19 photos on disk (AVIF+WebP) with credit and license',
  totalErrorPhotos >= 19 &&
    errorPhotos.filter((p) => p.illustrative === true).length >= 11 &&
    errorPhotos.every((p) => {
      const base = p.src.replace(/^\//, '');
      return (
        p.credit && p.license && p.sourcePage && p.alt && p.caption &&
        existsSync(join(ROOT, 'public', `${base}.webp`)) &&
        existsSync(join(ROOT, 'public', `${base}.avif`))
      );
    }),
  `photos ${totalErrorPhotos}`,
);

assert(
  'non-Chilean photo-backed entries use only flagged illustrative photos',
  coinErrors
    .filter((e) => (e.coinPhoto || (e.photos && e.photos.length > 0)) && e.chileCase !== true)
    .every((e) => (e.photos ?? []).every((p) => p.illustrative === true)),
);

assert(
  'every local photo carries a license credit',
  Object.values(photos).every((p) => p.credit && p.license && p.sourcePage.startsWith('https://commons.wikimedia.org/')),
);

assert(
  'every type has AVIF and WebP reference photos on disk',
  denominations.every((d) =>
    d.types.every((t) => {
      const base = (typePhotos[t.wcSlug] || '').replace(/\.(webp|jpg)$/, '').replace(/^\//, '');
      return base !== '' && existsSync(join(ROOT, 'public', `${base}.webp`)) && existsSync(join(ROOT, 'public', `${base}.avif`));
    }),
  ) && !!typePhotos['6853-50-pesos-error-chiie'],
);

assert(
  'every type declares the year of its photographed specimen',
  denominations.every((d) => d.types.every((t) => typeof typePhotoYears[t.wcSlug] === 'number')),
);

const yearPhotoKeys = Object.keys(yearPhotos);
const yearPhotoDir = join(ROOT, 'public/images/numismatica/anos');
const yearPhotoFiles = existsSync(yearPhotoDir) ? readdirSync(yearPhotoDir) : [];
const yearPhotoBaseNames = new Set(yearPhotoKeys);

assert(
  'curated specific-year photos cover 120+ fichas and every mapped key has files on disk',
  yearPhotoKeys.length >= 120 &&
    yearPhotoKeys.length <= entries.length &&
    yearPhotoKeys.every((k) => {
      const base = yearPhotos[k].replace(/\.webp$/, '').replace(/^\//, '');
      return existsSync(join(ROOT, 'public', `${base}.webp`)) && existsSync(join(ROOT, 'public', `${base}.avif`));
    }),
  `covered ${yearPhotoKeys.length}`,
);

assert(
  'every specific-year photo has a source and recorded native dimensions',
  yearPhotoKeys.every(
    (k) =>
      typeof yearPhotoSources[k] === 'string' &&
      yearPhotoSources[k].startsWith('https://') &&
      Number.isInteger(yearPhotoDimensions[k]?.width) &&
      Number.isInteger(yearPhotoDimensions[k]?.height),
  ) &&
    Object.keys(yearPhotoSources).length === yearPhotoKeys.length &&
    Object.keys(yearPhotoDimensions).length === yearPhotoKeys.length,
  `sources ${Object.keys(yearPhotoSources).length}, dims ${Object.keys(yearPhotoDimensions).length}`,
);

let dimensionMismatches = [];
for (const k of yearPhotoKeys) {
  const meta = await sharp(join(ROOT, 'public', yearPhotos[k].replace(/^\//, ''))).metadata();
  const dim = yearPhotoDimensions[k];
  if (!dim || dim.width !== meta.width || dim.height !== meta.height) {
    dimensionMismatches.push(`${k}: data ${dim?.width}x${dim?.height} vs file ${meta.width}x${meta.height}`);
  }
}
assert('recorded specific-year photo dimensions match the WebP files', dimensionMismatches.length === 0, dimensionMismatches.slice(0, 4).join('; '));

const orphanYearFiles = yearPhotoFiles.filter((f) => !yearPhotoBaseNames.has(f.replace(/\.(avif|webp)$/, '')));
assert('no orphan AVIF/WebP files remain in public/images/numismatica/anos', orphanYearFiles.length === 0, orphanYearFiles.slice(0, 6).join(', '));

const rejectedYearPhotoKeys = [
  '1-peso-2000',
  '1-peso-2005',
  '1-peso-2011',
  '1-peso-2013',
  '5-pesos-1986',
  '5-pesos-1995',
  '10-pesos-1976',
  '10-pesos-1982',
  '10-pesos-1986',
  '10-pesos-2022',
  '50-pesos-2015',
  '50-pesos-2022',
  '100-pesos-1987',
  '100-pesos-2015',
  '500-pesos-2014',
  '500-pesos-2022',
];
assert(
  'audited-out year photos stay removed (wrong coin, placeholder, album, lot, slab)',
  rejectedYearPhotoKeys.every((k) => !(k in yearPhotos) && !(k in yearPhotoSources) && !(k in yearPhotoDimensions)),
  rejectedYearPhotoKeys.filter((k) => k in yearPhotos).join(', '),
);

// ─── Routing ────────────────────────────────────────────────────────────────

console.log('\n── Numismática: rutas');
const routesSrc = read('src/data/routes.ts') || '';
assert('routes.ts registers generated numismatica groups', routesSrc.includes('numismaticaRouteGroups'));

assert(
  'every year entry resolves to a route group',
  entries.every((e) => groupPaths.has(`/es/numismatica/${e.denomination.slug}/${e.year}/`)),
);

for (const path of [
  '/es/numismatica/',
  '/es/numismatica/errores/',
  '/es/numismatica/conservacion/',
  '/es/numismatica/identificar/',
  '/es/numismatica/metodologia/',
  '/es/numismatica/glosario/',
  ...denominations.map((d) => `/es/numismatica/${d.slug}/`),
]) {
  assert(`route group for ${path}`, groupPaths.has(path));
}

assert(
  'footer links the section (ES)',
  (read('src/components/Footer.astro') || '').includes('/es/numismatica/'),
);

// ─── Built output ───────────────────────────────────────────────────────────

if (BUILT) {
  console.log('\n── Numismática: salida compilada');
  const hub = read('dist/es/numismatica/index.html');
  assert('[built] hub exists', !!hub, 'run npm run build first');
  assert(
    '[built] hub finder has denomination and year selects',
    !!hub && hub.includes('id="finder-denom"') && hub.includes('id="finder-year"'),
  );
  assert(
    '[built] hub finder ships instant verdict data, cards container and share script',
    !!hub && hub.includes('id="finder-result"') && hub.includes('id="finder-cards"') && hub.includes('data-tier=') && !hub.includes('year-chip') && (read('dist/assets/js/numismatica-share.js') || '').length > 100,
  );
  assert('[built] hub mentions CHIIE and denominations', !!hub && hub.includes('CHIIE') && hub.includes('/es/numismatica/100-pesos/'));
  assert('[built] hub contribution form accepts error photos with authorization', !!hub && hub.includes('Fotografía de un error (con autorización)') && hub.includes('autorización para publicarla'));

  const glossary = read('dist/es/numismatica/glosario/index.html') || '';
  assert(
    '[built] glosario defines grade and coin terms with anchor ids',
    ['id="unc"', 'id="xf"', 'id="vf"', 'id="fdc"', 'id="anverso"', 'id="km"'].every((needle) => glossary.includes(needle)) &&
      glossary.includes('DefinedTermSet'),
  );
  assert(
    '[built] abbreviations link to glossary anchors from hub, conservation, ficha and denominacion',
    hub.includes('/es/numismatica/glosario/#unc') &&
      (read('dist/es/numismatica/conservacion/index.html') || '').includes('/es/numismatica/glosario/#unc') &&
      (read('dist/es/numismatica/100-pesos/1991/index.html') || '').includes('/es/numismatica/glosario/#vf') &&
      (read('dist/es/numismatica/100-pesos/1991/index.html') || '').includes('/es/numismatica/glosario/#unc') &&
      (read('dist/es/numismatica/100-pesos/index.html') || '').includes('/es/numismatica/glosario/#unc'),
  );

  for (const rel of [
    'dist/es/numismatica/errores/index.html',
    'dist/es/numismatica/conservacion/index.html',
    'dist/es/numismatica/identificar/index.html',
    'dist/es/numismatica/metodologia/index.html',
    'dist/es/numismatica/glosario/index.html',
    'dist/es/numismatica/50-pesos/2008/index.html',
    'dist/es/numismatica/100-pesos/1991/index.html',
    'dist/es/numismatica/10-pesos/1976/index.html',
    'dist/es/numismatica/100-pesos/2025/index.html',
  ]) {
    assert(`[built] ${rel} exists`, !!read(rel));
  }

  const chiiePage = read('dist/es/numismatica/50-pesos/2008/index.html') || '';
  assert('[built] $50 2008 warns about CHIIE', chiiePage.includes('CHIIE'));
  const fiche1991 = read('dist/es/numismatica/100-pesos/1991/index.html') || '';
  assert(
    '[built] year fiche has share summary button and low-mintage suggestions',
    fiche1991.includes('data-share-text=') && fiche1991.includes('Otras acuñaciones bajas de $100') && fiche1991.includes('/es/numismatica/100-pesos/1989/'),
  );
  assert(
    '[built] year fiche embeds its specific-year photo and denom table has thumbs',
    (read('dist/es/numismatica/100-pesos/1991/index.html') || '').includes('/images/numismatica/anos/100-pesos-1991.avif') &&
      (read('dist/es/numismatica/100-pesos/index.html') || '').includes('/images/numismatica/anos/100-pesos-1991.webp'),
  );
  const auditedOutFiche = read('dist/es/numismatica/1-peso/2011/index.html') || '';
  assert(
    '[built] audited-out year photo falls back to the verified type photo on ficha and table',
    auditedOutFiche.includes('/images/numismatica/tipos/349-1-peso.avif') &&
      !auditedOutFiche.includes('/images/numismatica/anos/1-peso-2011') &&
      !(read('dist/es/numismatica/1-peso/index.html') || '').includes('/images/numismatica/anos/1-peso-2011'),
  );
  const curatedFiche = read('dist/es/numismatica/100-pesos/1991/index.html') || '';
  assert(
    '[built] specific-year photo exposes native dimensions and display cap',
    curatedFiche.includes('width="707"') && curatedFiche.includes('height="760"') && curatedFiche.includes('max-width:640px'),
  );
  assert(
    '[built] hub and errors page embed per-type AVIF/WebP photos',
    (hub || '').includes('/images/numismatica/tipos/341-500-pesos-cardinal-raul-silva-henriquez.avif') &&
      (read('dist/es/numismatica/errores/index.html') || '').includes('6853-50-pesos-error-chiie.webp'),
  );
  const erroresPage = read('dist/es/numismatica/errores/index.html') || '';
  assert(
    '[built] errors page renders expanded catalog, photo galleries and glossary links',
    [
      '/images/numismatica/errores/doble-cuno-1951-ddo.avif',
      '/images/numismatica/errores/doble-cuno-1958-ddr.webp',
      '/images/numismatica/errores/ceca-1892.webp',
      '/images/numismatica/errores/cospel-recortado-1934.avif',
      '/images/numismatica/errores/huevo-frito-ejemplo-euro.avif',
      '/images/numismatica/errores/descentrado-ejemplo-eeuu.webp',
      '/images/numismatica/errores/mula-ejemplo-obv.webp',
      '/images/numismatica/errores/die-cap-ejemplo.avif',
      'id="doble-cuno"',
      'id="marca-ceca"',
      'id="huevo-frito"',
      'id="brockage"',
      'id="mula"',
      'id="die-cap"',
      'id="sobre-objeto"',
      'id="falsificacion"',
      'Caso documentado en Chile',
      'Ejemplo ilustrativo · no es moneda chilena',
      '/es/numismatica/glosario/',
      'Fotos con permiso',
      '/es/numismatica/#aportar',
    ].every((needle) => erroresPage.includes(needle)),
  );

  const sitemap = read('dist/sitemap-0.xml') || read('dist/sitemap.xml') || '';
  assert(
    '[built] sitemap includes numismatica year pages',
    sitemap.includes('https://tooltician.com/es/numismatica/50-pesos/2008/') &&
      sitemap.includes('https://tooltician.com/es/numismatica/100-pesos/1991/'),
  );

  const localImg = 'dist/images/numismatica/monedas-1-y-5-pesos.jpg';
  assert('[built] local photo copied to dist', existsSync(join(ROOT, localImg)));
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) {
  console.log('Failures:', failures.join(' | '));
  process.exit(1);
}
