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
  errorPhotoDimensions,
  chiieValues,
  valueTierFromUsd,
  formatUSDRef,
  formatCLPApprox,
  PRICE_CONSULTED_LABEL,
  PRICE_NEXT_REVIEW_LABEL,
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
const mintageOfEntry = (e) => {
  let best = null;
  for (const y of e.years) if (y.mintage !== null && (best === null || y.mintage > best)) best = y.mintage;
  return best;
};
const minCatalogYear = Math.min(...entries.map((e) => e.year));
const maxCatalogYear = Math.max(...entries.map((e) => e.year));
const catalogYears = [...new Set(entries.map((e) => e.year))].sort((a, b) => a - b);
const entriesWithMintage = entries.filter((e) => mintageOfEntry(e) !== null);
const knownBySlug = Object.fromEntries(
  denominations.map((d) => [
    d.slug,
    entries.filter((e) => e.denomination.slug === d.slug && mintageOfEntry(e) !== null).length,
  ]),
);
const missingBySlug = Object.fromEntries(
  denominations.map((d) => [
    d.slug,
    entries.filter((e) => e.denomination.slug === d.slug && mintageOfEntry(e) === null).length,
  ]),
);
const knownDenoms = denominations.filter((d) => knownBySlug[d.slug] > 0).length;
const missingDenoms = denominations.filter((d) => knownBySlug[d.slug] === 0);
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
  '$100 2025 mintage is the announced 30,000,000 from the BCCh centenary announcement',
  centennial?.years.some((y) => y.mintage === 30000000 && y.mintageSource === 'bcch-centenario-2025'),
  centennial ? JSON.stringify(centennial.years) : 'entry missing',
);

const bcchTaExpected = [
  ['10-pesos', 2023, 261100000],
  ['50-pesos', 2023, 24000000],
  ['500-pesos', 2023, 34000000],
];
assert(
  'BCCh TA 106/2026 fills the three 2023 fichas with explicit source',
  bcchTaExpected.every(([slug, year, amount]) => {
    const entry = find(slug, year);
    return entry?.years.some((y) => y.mintage === amount && y.mintageSource === 'bcch-ta-106-2026');
  }),
);
const allYearRows = denominations.flatMap((d) => d.types.flatMap((t) => t.years));
const allowedMintageSources = new Set(['wcc', 'bcch-ta-106-2026', 'bcch-centenario-2025']);
const validMintageSource = (source) =>
  allowedMintageSources.has(source) || /^numista-\d+$/.test(source ?? '');
assert(
  'every mintage row carries a valid explicit source (null rows carry none)',
  allYearRows.every((y) =>
    y.mintage === null
      ? y.mintageSource === undefined && y.mintageNote === undefined
      : typeof y.mintage === 'number' &&
        y.mintage > 0 &&
        validMintageSource(y.mintageSource) &&
        (y.mintageNote === undefined || typeof y.mintageNote === 'string'),
  ) &&
    allYearRows.length === 213 &&
    allYearRows.filter((y) => y.mintage !== null).length === 205 &&
    allYearRows.filter((y) => y.mintage === null).length === 8,
  `rows ${allYearRows.length}, non-null ${allYearRows.filter((y) => y.mintage !== null).length}`,
);
const entriesWithWccMintage = entries.filter((e) =>
  e.years.some((y) => y.mintage !== null && y.mintageSource === 'wcc'),
);
const entriesWithNumistaMintage = entries.filter((e) =>
  e.years.some((y) => y.mintage !== null && y.mintageSource.startsWith('numista-')),
);
const entriesWithBcchTaMintage = entries.filter((e) =>
  e.years.some((y) => y.mintage !== null && y.mintageSource === 'bcch-ta-106-2026'),
);
const entriesWithBcchCentenarioMintage = entries.filter((e) =>
  e.years.some((y) => y.mintage !== null && y.mintageSource === 'bcch-centenario-2025'),
);
assert(
  'mintage coverage counts by source are 202 entries: 80 WCC, 118 Numista, 3 BCCh TA 106/2026, 1 BCCh centenary',
  entriesWithMintage.length === 202 &&
    entriesWithWccMintage.length === 80 &&
    entriesWithNumistaMintage.length === 118 &&
    entriesWithBcchTaMintage.length === 3 &&
    entriesWithBcchCentenarioMintage.length === 1,
  `${entriesWithMintage.length}/${entriesWithWccMintage.length}/${entriesWithNumistaMintage.length}/${entriesWithBcchTaMintage.length}/${entriesWithBcchCentenarioMintage.length}`,
);
const tenPesos2023 = find('10-pesos', 2023);
const tenPesos1985 = find('10-pesos', 1985);
const tenPesos2023Type = denominations
  .find((d) => d.slug === '10-pesos')
  .types.find((t) => t.years.some((y) => y.year === 2023));
const tenPesos1985Type = denominations
  .find((d) => d.slug === '10-pesos')
  .types.find((t) => t.years.some((y) => y.year === 1985));
const onePeso1993 = find('1-peso', 1993);
const onePeso231Type = denominations
  .find((d) => d.slug === '1-peso')
  .types.find((t) => t.km === '231');
const bcchMeta = data.mintageSourceFor(tenPesos2023Type, tenPesos2023.years[0]);
const wccMeta = data.mintageSourceFor(tenPesos1985Type, tenPesos1985.years[0]);
const numistaMeta = data.mintageSourceFor(onePeso231Type, onePeso1993.years[0]);
assert(
  'mintageSourceFor returns BCCh metadata, WCC type URL fallback and Numista catalogue metadata',
  bcchMeta?.id === 'bcch-ta-106-2026' &&
    bcchMeta?.kind === 'official' &&
    bcchMeta?.shortLabel === 'BCCh · resp. 106/2026' &&
    bcchMeta?.url === data.BCCH_MINTAGE_TA_URL &&
    bcchMeta?.granularity.includes('denominación y año calendario') &&
    bcchMeta?.precisionNote?.includes('±50.000') &&
    wccMeta?.id === 'wcc' &&
    wccMeta?.kind === 'catalogue' &&
    Boolean(wccMeta?.url?.startsWith('https://www.worldcoinscatalog.com/chile/')) &&
    numistaMeta?.id === 'numista-1866' &&
    numistaMeta?.kind === 'catalogue' &&
    numistaMeta?.shortLabel === 'Numista · N.º 1866' &&
    numistaMeta?.url === 'https://en.numista.com/1866' &&
    numistaMeta?.granularity.includes('variedad') &&
    data.isOfficialMintage(tenPesos2023.years[0]) === true &&
    data.isOfficialMintage(tenPesos1985.years[0]) === false &&
    data.isOfficialMintage(onePeso1993.years[0]) === false,
);
const onePeso1992 = find('1-peso', 1992);
assert(
  'Numista fills missing years only, keeps BCCh/WCC precedence and records mixed 1992 variants',
  onePeso1992.years.some((y) => y.mintage === null && y.mintageSource === undefined) &&
    onePeso1992.years.some((y) => y.mintage === 167250000 && y.mintageSource === 'numista-1866') &&
    onePeso1993.years[0].mintage === 420000000 &&
    onePeso1993.years[0].mintageSource === 'numista-1866' &&
    find('10-pesos', 2023).years.some((y) => y.mintageSource === 'bcch-ta-106-2026') &&
    find('50-pesos', 2023).years.some((y) => y.mintageSource === 'bcch-ta-106-2026' && y.mintage === 24000000) &&
    find('500-pesos', 2023).years.some((y) => y.mintageSource === 'bcch-ta-106-2026') &&
    find('100-pesos', 2025).years.some((y) => y.mintageSource === 'bcch-centenario-2025') &&
    find('500-pesos', 2010).years[0].mintage === 3000000 &&
    find('500-pesos', 2010).years[0].mintageSource === 'numista-2722' &&
    find('100-pesos', 2018).years[0].mintage === 39600000 &&
    find('100-pesos', 2018).years[0].mintageSource === 'numista-2845' &&
    find('10-pesos', 2010).years.some((y) => y.mintage === 375000000 && y.mintageSource === 'wcc') &&
    find('1-peso', 2012).years.some((y) => y.mintage === 160000000 && y.mintageSource === 'wcc'),
);
assert(
  'Numista fills with variant/mint caveats carry visible per-year notes',
  allYearRows.filter((y) => y.mintageNote).length === 10 &&
    find('50-pesos', 2008).years[0].mintage === 10000000 &&
    find('50-pesos', 2008).years[0].mintageSource === 'numista-2834' &&
    find('50-pesos', 2008).years[0].mintageNote?.includes('fecha estrecha') &&
    find('5-pesos', 2001).years[0].mintage === 37900000 &&
    find('5-pesos', 2001).years[0].mintageNote?.includes('Sudáfrica') &&
    find('10-pesos', 2014).years[0].mintageNote?.includes('Países Bajos') &&
    find('500-pesos', 2002).years[0].mintageNote?.includes('fecha grande') &&
    find('1-peso', 2015).years[0].mintage === 155600000 &&
    find('1-peso', 2015).years[0].mint === 'Utrecht' &&
    find('1-peso', 2015).years[0].mintageSource === 'numista-1866',
);
assert(
  'the six entries still without any mintage are exactly 2021-2022 of $10, $50 and $100',
  entries
    .filter((e) => !e.years.some((y) => y.mintage !== null))
    .map((e) => `${e.denomination.slug}-${e.year}`)
    .sort()
    .join(',') === '10-pesos-2021,10-pesos-2022,100-pesos-2021,100-pesos-2022,50-pesos-2021,50-pesos-2022',
);

assert(
  'CHIIE error is documented',
  coinErrors.some((e) => e.anchor === 'chiie' && e.detail.includes('CHIIE')),
);

assert(
  'CLP equivalents are rounded by magnitude and expose the original USD source value',
  formatCLPApprox(0.27 * 1032) === '≈ $280' &&
    formatCLPApprox(15.94 * 1032) === '≈ $16.500' &&
    formatCLPApprox(14.03 * 1032) === '≈ $14.500' &&
    formatCLPApprox(9.63 * 1032) === '≈ $9.900' &&
    formatCLPApprox(55.68 * 1032) === '≈ $57.500' &&
    formatCLPApprox(4.03 * 1032) === '≈ $4.200' &&
    formatCLPApprox(null) === 'Sin dato' &&
    formatUSDRef(0.27) === 'US$ 0,27' &&
    formatUSDRef(15.94) === 'US$ 15,94' &&
    formatUSDRef(null) === 'Sin dato' &&
    PRICE_CONSULTED_LABEL === '16 de diciembre de 2026' &&
    PRICE_NEXT_REVIEW_LABEL === 'diciembre de 2027',
);

const metodologiaPriceSrc = read('src/pages/es/numismatica/metodologia/index.astro') || '';
assert(
  'methodology derives consultation/review dates from constants and documents rounding + USD source',
  !metodologiaPriceSrc.includes('16 de diciembre de 2026') &&
    metodologiaPriceSrc.includes('{PRICE_CONSULTED_LABEL}') &&
    metodologiaPriceSrc.includes('{PRICE_NEXT_REVIEW_LABEL}') &&
    metodologiaPriceSrc.includes('redondean'),
);

assert(
  'CHIIE variant carries its own sourced UNC/XF/VF references for 2008 and 2009',
  chiieValues[2008]?.uncRefUSD === 15.94 &&
    chiieValues[2008]?.xfRefUSD === 14.03 &&
    chiieValues[2008]?.vfRefUSD === 9.63 &&
    chiieValues[2009]?.uncRefUSD === 55.68 &&
    chiieValues[2009]?.xfRefUSD === 49 &&
    chiieValues[2009]?.vfRefUSD === null &&
    chiieValues[2008]?.mintage === null &&
    chiieValues[2008]?.sourceUrl.includes('6853-50-pesos-error-chiie') &&
    valueTierFromUsd(chiieValues[2008].uncRefUSD, 50).label === 'Pieza escasa o con variante valiosa' &&
    valueTierFromUsd(0.27, 50).label === 'De interés menor',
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

let errorDimMismatches = [];
for (const p of errorPhotos) {
  const key = p.src.split('/').pop();
  const meta = await sharp(join(ROOT, 'public', `${p.src.replace(/^\//, '')}.webp`)).metadata();
  const dim = errorPhotoDimensions[key];
  if (!dim || dim.width !== meta.width || dim.height !== meta.height) {
    errorDimMismatches.push(`${key}: data ${dim?.width}x${dim?.height} vs file ${meta.width}x${meta.height}`);
  }
}
assert(
  'every error photo has recorded native width/height matching the WebP file',
  errorPhotoDimensions && errorDimMismatches.length === 0,
  errorDimMismatches.slice(0, 4).join('; '),
);

const errorRespIssues = [];
for (const p of errorPhotos) {
  const key = p.src.split('/').pop();
  const width = errorPhotoDimensions[key]?.width ?? 0;
  for (const variant of [480, 800]) {
    if (width <= variant) continue;
    for (const ext of ['avif', 'webp']) {
      const file = join(ROOT, 'public/images/numismatica/errores/resp', `${key}-${variant}.${ext}`);
      if (!existsSync(file)) {
        errorRespIssues.push(`${key}-${variant}.${ext} missing`);
        continue;
      }
      const meta = await sharp(file).metadata();
      if (meta.width !== variant) errorRespIssues.push(`${key}-${variant}.${ext} is ${meta.width}px`);
    }
  }
}
assert(
  'error photos ship 480w/800w responsive AVIF/WebP variants on disk',
  errorRespIssues.length === 0,
  errorRespIssues.slice(0, 5).join('; '),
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
  'curated specific-year photos cover 80+ fichas and every mapped key has files on disk',
  yearPhotoKeys.length >= 80 &&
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

const thumbIssues = [];
for (const k of yearPhotoKeys) {
  for (const ext of ['avif', 'webp']) {
    const thumbPath = join(ROOT, 'public/images/numismatica/thumbs', `${k}.${ext}`);
    if (!existsSync(thumbPath)) {
      thumbIssues.push(`${k}.${ext} missing`);
    }
  }
  const webpThumb = join(ROOT, 'public/images/numismatica/thumbs', `${k}.webp`);
  if (existsSync(webpThumb)) {
    const meta = await sharp(webpThumb).metadata();
    if ((meta.width ?? 9999) > 160) thumbIssues.push(`${k}.webp is ${meta.width}px wide`);
  }
}
assert(
  'every curated year photo has <=160px AVIF/WebP table thumbnails on disk',
  thumbIssues.length === 0 && existsSync(join(ROOT, 'scripts/build-numismatica-thumbs.mjs')),
  thumbIssues.slice(0, 6).join('; '),
);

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

// Segunda auditoría (2026-12-17, estricta): la moneda debe mostrar en la propia
// imagen el año de la ficha. Fuera las que muestran otro año y las que no lo muestran.
const yearMismatchPhotoKeys = [
  '10-pesos-1989', // mostraba 1981
  '10-pesos-1991', // mostraba 1993
  '10-pesos-1999', // mostraba 1990
  '100-pesos-2013', // mostraba 2014
  '5-pesos-1989', // mostraba 1981
  '500-pesos-2018', // mostraba 2008
];
const unverifiableYearPhotoKeys = [
  '1-peso-1989',
  '1-peso-2001',
  '10-pesos-2004',
  '100-pesos-2017',
  '5-pesos-1997',
  '50-pesos-2009',
  '500-pesos-2000',
];
assert(
  'year-mismatched photos stay removed (example: 10-pesos-1989 showed 1981)',
  yearMismatchPhotoKeys.every((k) => !(k in yearPhotos) && !(k in yearPhotoSources) && !(k in yearPhotoDimensions)),
  yearMismatchPhotoKeys.filter((k) => k in yearPhotos).join(', '),
);
assert(
  'single-side photos without a legible year stay removed',
  unverifiableYearPhotoKeys.every((k) => !(k in yearPhotos) && !(k in yearPhotoSources) && !(k in yearPhotoDimensions)),
  unverifiableYearPhotoKeys.filter((k) => k in yearPhotos).join(', '),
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
assert(
  'footer keeps one Numismática link (glossary is reachable inside the section)',
  (() => {
    const footerSrc = read('src/components/Footer.astro') || '';
    return footerSrc.includes('/es/numismatica/') && !footerSrc.includes('/es/numismatica/glosario/');
  })(),
);

// ─── Progressive enhancement (no-JS) ───────────────────────────────────────

console.log('\n── Numismática: resiliencia sin JavaScript');
const globalCss = read('src/styles/global.css') || '';
const baseLayout = read('src/layouts/BaseLayout.astro') || '';
const siteLayoutJs = read('public/assets/js/site-layout.js') || '';
const revealInitJs = read('public/assets/js/reveal-init.js') || '';

assert(
  'reveal content is visible by default; hiding is scoped to .has-js and disabled for print',
  globalCss.includes('.has-js .reveal {') &&
    globalCss.includes('.has-js .reveal.visible {') &&
    !/(^|\n)\.reveal\s*\{\s*opacity:\s*0/m.test(globalCss) &&
    globalCss.includes('@media print') &&
    globalCss.includes('html:not(.has-js) [data-js-only]') &&
    globalCss.includes('.has-js [data-nojs]'),
);

assert(
  'reveal-init.js runs in <head> before body paint and marks .has-js only when JS executes',
  baseLayout.includes('<script is:inline src="/assets/js/reveal-init.js"></script>') &&
    baseLayout.indexOf('/assets/js/reveal-init.js') < baseLayout.indexOf('<slot name="head"') &&
    !!revealInitJs &&
    revealInitJs.includes("classList.add('has-js')") &&
    revealInitJs.includes('dataset.revealReady'),
);

assert(
  'site-layout reveals everything when IntersectionObserver is unavailable and signals readiness',
  siteLayoutJs.includes("'IntersectionObserver' in window") &&
    siteLayoutJs.includes("classList.add('visible')") &&
    siteLayoutJs.includes("dataset.revealReady = '1'"),
);

const fichaTemplate = read('src/pages/es/numismatica/[denominacion]/[anio]/index.astro') || '';
assert(
  'ficha values table switches to labelled stacked cards on mobile (<=768px)',
  fichaTemplate.includes('@media (max-width: 768px)') &&
    fichaTemplate.includes('.fiche-table thead') &&
    fichaTemplate.includes('content: attr(data-label)') &&
    fichaTemplate.includes('grid-template-columns: minmax(0, 1fr) auto') &&
    fichaTemplate.includes('overflow-x: auto;'),
);

// ─── Stable section navigation, identifier and errors index ─────────────────

console.log('\n── Numismática: navegación estable e identificador');
const subnavPages = [
  ['src/pages/es/numismatica/index.astro', 'catalogo'],
  ['src/pages/es/numismatica/[denominacion]/index.astro', 'catalogo'],
  ['src/pages/es/numismatica/[denominacion]/[anio]/index.astro', 'catalogo'],
  ['src/pages/es/numismatica/identificar/index.astro', 'identificar'],
  ['src/pages/es/numismatica/errores/index.astro', 'errores'],
  ['src/pages/es/numismatica/conservacion/index.astro', 'conservacion'],
  ['src/pages/es/numismatica/glosario/index.astro', 'glosario'],
  ['src/pages/es/numismatica/metodologia/index.astro', 'metodologia'],
];
assert(
  'every numismatica page uses the shared primary item and its section subnav (no per-page navItems)',
  subnavPages.every(([rel, key]) => {
    const src = read(rel) || '';
    return (
      src.includes(`<NumismaticaSectionNav current="${key}" />`) &&
      src.includes('items={numismaticaPrimaryItems}') &&
      !src.includes('const navItems')
    );
  }),
);
const navData = read('src/data/numismaticaNav.ts') || '';
const sectionNavSrc = read('src/components/NumismaticaSectionNav.astro') || '';
assert(
  'section subnav defines the six stable links, active aria-current and fixed-bar offset',
  ['/es/numismatica/', '/es/numismatica/identificar/', '/es/numismatica/errores/', '/es/numismatica/conservacion/', '/es/numismatica/glosario/', '/es/numismatica/metodologia/'].every((href) =>
    navData.includes(`href: '${href}'`),
  ) &&
    sectionNavSrc.includes("aria-current={item.key === current ? 'page' : undefined}") &&
    sectionNavSrc.includes('top: var(--nav-height)') &&
    sectionNavSrc.includes(':global(body:has(.num-subnav) main)'),
);
const identifierSrc = read('src/components/NumismaticaIdentifier.astro') || '';
const identifierJs = read('public/assets/js/numismatica-identifier.js') || '';
assert(
  'identifier links to the exact type anchor and ships a show-all toggle',
  identifierSrc.includes('href={`/es/numismatica/${c.denominationSlug}/#${c.wcSlug}`}') &&
    identifierSrc.includes('Ver ficha del tipo') &&
    identifierSrc.includes('data-id-toggle') &&
    identifierJs.includes('data-id-toggle') &&
    identifierJs.includes('expanded = !expanded') &&
    (read('src/pages/es/numismatica/identificar/index.astro') || '').includes('collapseUntilFiltered={true}') &&
    (read('src/pages/es/numismatica/[denominacion]/index.astro') || '').includes('id={t.wcSlug}'),
);
const erroresSrc = read('src/pages/es/numismatica/errores/index.astro') || '';
assert(
  'errors page has a sticky in-page index under the subnav with adjusted anchor offsets',
  erroresSrc.includes('class="error-index-bar"') &&
    erroresSrc.includes('position: sticky;') &&
    erroresSrc.includes('top: calc(var(--nav-height) + 44px)') &&
    erroresSrc.includes('aria-label="Índice de errores"') &&
    erroresSrc.includes('scroll-margin-top: calc(var(--nav-height) + 44px + 5rem)'),
);

// ─── Accessibility & legibility guards ──────────────────────────────────────

console.log('\n── Numismática: accesibilidad y legibilidad');
const navbarSrc = read('src/components/Navbar.astro') || '';
const footerSrc = read('src/components/Footer.astro') || '';
const identificarSrc = read('src/pages/es/numismatica/identificar/index.astro') || '';
const glossarySrc = read('src/pages/es/numismatica/glosario/index.astro') || '';
const smallFontFiles = [
  ...subnavPages.map(([rel]) => rel),
  'src/components/NumismaticaIdentifier.astro',
  'src/components/NumismaticaSectionNav.astro',
  'src/components/Navbar.astro',
];
const tinyDeclarations = [];
for (const rel of smallFontFiles) {
  const src = read(rel) || '';
  for (const m of src.matchAll(/font-size:\s*(0\.\d+)rem/g)) {
    if (Number(m[1]) < 0.75) tinyDeclarations.push(`${rel}: ${m[0]}`);
  }
}
assert(
  'no explicit font-size below 0.75rem (12px) in numismatica styles and shared nav',
  tinyDeclarations.length === 0,
  tinyDeclarations.slice(0, 6).join('; '),
);
assert(
  'numismatica pages hide the ES/EN switch (ES-only section); Navbar name includes visible label elsewhere',
  subnavPages.every(([rel]) => (read(rel) || '').includes('hideLangSwitch')) &&
    navbarSrc.includes('hideLangSwitch') &&
    navbarSrc.includes("'EN — Cambiar a inglés'") &&
    navbarSrc.includes("'ES — Cambiar a español'"),
);
assert(
  'identifier tips follow an h2 to avoid the h1→h3 heading-order jump',
  identificarSrc.includes('<h2 class="tips-title reveal">Cómo confirmar el tipo</h2>'),
);
assert(
  'key touch targets reach 44px and identifier toggle exposes aria-controls/aria-expanded',
  sectionNavSrc.includes('min-height: 44px;') &&
    footerSrc.includes('min-height: 44px;') &&
    glossarySrc.includes('min-height: 44px;') &&
    erroresSrc.includes('min-height: 44px;') &&
    fichaTemplate.includes('min-height: 44px;') &&
    identifierSrc.includes('aria-controls={`${idPrefix}-list`}') &&
    identifierSrc.includes('aria-expanded="false"') &&
    identifierSrc.includes('id={`${idPrefix}-list`}'),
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
  assert(
    '[built] $50 2008 shows a dual verdict for common type vs CHIIE variant with own values',
    chiiePage.includes('¿Tu moneda dice «CHILE» o «CHIIE»?') &&
      chiiePage.includes('Tipo común · anverso «CHILE»') &&
      chiiePage.includes('Error de cuño · anverso «CHIIE»') &&
      chiiePage.includes('KM 219.3') &&
      chiiePage.includes('≈ $280') &&
      chiiePage.includes('US$ 0,27') &&
      chiiePage.includes('≈ $16.500') &&
      chiiePage.includes('≈ $14.500') &&
      chiiePage.includes('≈ $9.900') &&
      chiiePage.includes('US$ 15,94') &&
      chiiePage.includes('US$ 14,03') &&
      chiiePage.includes('US$ 9,63') &&
      chiiePage.includes('https://www.worldcoinscatalog.com/chile/6853-50-pesos-error-chiie') &&
      !chiiePage.includes('verdict-hot'),
  );
  assert(
    '[built] $50 2008 share summary names both variants and caps the CHIIE photo width',
    /data-share-text="[^"]*«CHILE»[^"]*\$280[^"]*«CHIIE»[^"]*\$16\.500/.test(chiiePage) &&
      chiiePage.includes('max-width:520px;margin-inline:auto'),
  );
  const chiiePage2009 = read('dist/es/numismatica/50-pesos/2009/index.html') || '';
  assert(
    '[built] $50 2009 also shows dual verdict with CHIIE 2009 references and handles missing VF',
    chiiePage2009.includes('¿Tu moneda dice «CHILE» o «CHIIE»?') &&
      chiiePage2009.includes('≈ $4.200') &&
      chiiePage2009.includes('≈ $57.500') &&
      chiiePage2009.includes('≈ $50.500') &&
      chiiePage2009.includes('US$ 55,68') &&
      chiiePage2009.includes('<title>Moneda de $50 2009: tipo común y error CHIIE | Tooltician</title>') &&
      chiiePage2009.includes('>Sin dato</dd>'),
  );
  const erroresChiie = read('dist/es/numismatica/errores/index.html') || '';
  assert(
    '[built] errors page publishes CHIIE catalog references for 2008 and 2009',
    erroresChiie.includes('Valor referencial de catálogo (KM 219.3)') &&
      erroresChiie.includes('2008: UNC ≈ $16.500 (US$ 15,94)') &&
      erroresChiie.includes('2009: UNC ≈ $57.500 (US$ 55,68)'),
  );
  assert(
    '[built] hub finder flags the 50-pesos 2008/2009 entries as having a CHIIE variant',
    (hub?.match(/data-chiie="1"/g) || []).length === 2 &&
      hub.includes('Tipo común: De interés menor') &&
      (read('dist/assets/js/numismatica-search.js') || '').includes('Revisa la variante CHIIE'),
  );
  const plainFiche = read('dist/es/numismatica/10-pesos/1985/index.html') || '';
  assert(
    '[built] non-CHIIE fichas keep the single verdict layout',
    !plainFiche.includes('¿Tu moneda dice «CHILE» o «CHIIE»?') && !plainFiche.includes('verdict-compare'),
  );
  assert(
    '[built] ficha table pairs rounded CLP with the original USD reference',
    plainFiche.includes('US$ 14,09') &&
      plainFiche.includes('≈ $14.500') &&
      plainFiche.includes('US$ 12,40'),
  );
  assert(
    '[built] hub finder reference carries rounded CLP + USD and methodology derives dates/rounding from constants',
    (hub || '').includes('data-ref="≈ $280 (US$ 0,27)"') &&
      (read('dist/es/numismatica/metodologia/index.html') || '').includes('próxima revisión: diciembre de 2027') &&
      (read('dist/es/numismatica/metodologia/index.html') || '').includes('redondean') &&
      (read('dist/es/numismatica/10-pesos/index.html') || '').includes('≈ $14.500') &&
      !(read('dist/es/numismatica/10-pesos/index.html') || '').includes('$14.541') &&
      (read('dist/es/numismatica/100-pesos/index.html') || '').includes('≈ $15.000') &&
      !(read('dist/es/numismatica/100-pesos/index.html') || '').includes('$15.170'),
  );
  const plainTextOf = (rel) =>
    (read(rel) || '')
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ');
  const metodologiaText = plainTextOf('dist/es/numismatica/metodologia/index.html');
  const ficheChiieText = plainTextOf('dist/es/numismatica/50-pesos/2008/index.html');
  const fichePlainText = plainTextOf('dist/es/numismatica/10-pesos/1985/index.html');
  const hubText = plainTextOf('dist/es/numismatica/index.html');
  const erroresText = plainTextOf('dist/es/numismatica/errores/index.html');
  const glossaryText = plainTextOf('dist/es/numismatica/glosario/index.html');
  const denomText = plainTextOf('dist/es/numismatica/100-pesos/index.html');
  assert(
    '[built] every price surface states values are third-party catalog estimates with non-public methodology, not sales averages or buy offers',
    metodologiaText.includes('metodología de cálculo y sus fuentes primarias no son públicas') &&
      metodologiaText.includes('Tampoco son un promedio de ventas cerradas ni una cotización de compra en Chile') &&
      metodologiaText.includes('una guía de comparación, no un precio de venta') &&
      ficheChiieText.includes('Es una estimación de catálogo de un tercero (metodología no pública), no un promedio de ventas cerradas ni una oferta de compra') &&
      fichePlainText.includes('Son estimaciones del catálogo citado (metodología no pública), no precios de venta ni ofertas de compra') &&
      hubText.includes('no son precios de venta ni ofertas de compra') &&
      erroresText.includes('Es una estimación de catálogo (metodología no pública), no un promedio de ventas ni una oferta de compra; no es una tasación') &&
      denomText.includes('Son estimaciones del catálogo citado (metodología no pública), no promedios de ventas ni ofertas de compra') &&
      glossaryText.includes('No es un promedio de ventas cerradas, una oferta de compra ni una tasación'),
  );
  const fiche1991 = read('dist/es/numismatica/100-pesos/1991/index.html') || '';
  assert(
    '[built] year fiche has share summary button and low-mintage suggestions',
    fiche1991.includes('data-share-text=') && fiche1991.includes('Otras acuñaciones bajas de $100') && fiche1991.includes('/es/numismatica/100-pesos/1989/'),
  );
  const denom100 = read('dist/es/numismatica/100-pesos/index.html') || '';
  assert(
    '[built] year fiche embeds its specific-year photo and denom table uses lightweight AVIF/WebP thumbs',
    (read('dist/es/numismatica/100-pesos/1991/index.html') || '').includes('/images/numismatica/anos/100-pesos-1991.avif') &&
      denom100.includes('/images/numismatica/thumbs/100-pesos-1991.avif') &&
      denom100.includes('/images/numismatica/thumbs/100-pesos-1991.webp') &&
      !denom100.includes('/images/numismatica/anos/100-pesos-1991.webp'),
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
    '[built] every page loads reveal-init.js in <head> and the file is copied to dist',
    !!hub &&
      hub.indexOf('/assets/js/reveal-init.js') > -1 &&
      hub.indexOf('/assets/js/reveal-init.js') < hub.indexOf('</head>') &&
      (read('dist/es/numismatica/errores/index.html') || '').includes('/assets/js/reveal-init.js') &&
      existsSync(join(ROOT, 'dist/assets/js/reveal-init.js')),
  );
  assert(
    '[built] hub marks JS-only finder/identifier controls and ships static fallbacks in HTML',
    !!hub &&
      /id="coin-finder"[^>]*data-js-only/.test(hub) &&
      /class="finder-stage"[^>]*data-js-only/.test(hub) &&
      hub.includes('El buscador instantáneo necesita JavaScript') &&
      /class="finder-nojs"[^>]*data-nojs/.test(hub) &&
      /class="identifier__controls"[^>]*data-js-only/.test(hub) &&
      /class="identifier__nojs"[^>]*data-nojs/.test(hub) &&
      /class="identifier__list"/.test(hub),
  );
  const shareNoJsFiche = read('dist/es/numismatica/100-pesos/1991/index.html') || '';
  assert(
    '[built] ficha share control is JS-only with a no-JS text fallback',
    /class="share-row"[^>]*data-js-only/.test(shareNoJsFiche) &&
      /class="share-nojs"[^>]*data-nojs/.test(shareNoJsFiche) &&
      shareNoJsFiche.includes('El botón para compartir necesita JavaScript'),
  );

  const finderJs = read('dist/assets/js/numismatica-search.js') || '';
  assert(
    '[built] hub finder has dependent years, URL state, disabled CTA until selection and view-all link',
    !!hub &&
      hub.includes('id="finder-more"') &&
      finderJs.includes('function refreshYearOptions()') &&
      finderJs.includes('new URLSearchParams(window.location.search)') &&
      finderJs.includes('history.replaceState') &&
      finderJs.includes('submitBtn.disabled = !denom && !year') &&
      finderJs.includes('Ver todas las fichas de '),
  );

  const yearSelect = (hub || '').match(/<select id="finder-year"[\s\S]*?<\/select>/)?.[0] || '';
  const optionYears = [...yearSelect.matchAll(/<option value="(\d{4})"/g)].map((m) => Number(m[1]));
  assert(
    '[built] hub finder year options are exactly the catalog years (no clock-derived years)',
    JSON.stringify(optionYears) === JSON.stringify(catalogYears),
    `options ${optionYears.length} vs catalog ${catalogYears.length}`,
  );
  assert(
    '[built] hub period and finder use catalog min/max, not the current year',
    new RegExp(`<dt[^>]*>Periodo</dt>\\s*<dd[^>]*>${minCatalogYear}–${maxCatalogYear}</dd>`).test(hub || '') &&
      (hub || '').includes(`${minCatalogYear}—${maxCatalogYear}`) &&
      !optionYears.some((y) => y > maxCatalogYear),
  );
  assert(
    '[built] hub publishes real mintage coverage and cites all three sources',
    (hub || '').includes('Cobertura de acuñación') &&
      (hub || '').includes(`${entriesWithMintage.length} de ${entries.length} fichas`) &&
      (hub || '').includes('Numista o del Banco Central de Chile según la ficha') &&
      (hub || '').includes('data-mintage="261.100.000 (BCCh · resp. 106/2026)"') &&
      (hub || '').includes('data-mintage="24.000.000 (BCCh · resp. 106/2026)"') &&
      (hub || '').includes('data-mintage="34.000.000 (BCCh · resp. 106/2026)"') &&
      (hub || '').includes('data-mintage="420.000.000 (Numista · N.º 1866)"') &&
      (hub || '').includes('data-mintage="3.000.000 (Numista · N.º 2722)"'),
  );

  const raritySection = (hub || '').split('id="coleccionables"')[1]?.split('</section>')[0] || '';
  assert(
    '[built] rarity index picks one lowest-mintage year per denomination with data and labels sources',
    raritySection.includes('Las acuñaciones más bajas por denominación') &&
      (raritySection.match(/class="rarity-row"/g) || []).length === knownDenoms &&
      raritySection.includes('/es/numismatica/1-peso/1977/') &&
      raritySection.includes('/es/numismatica/100-pesos/1991/') &&
      raritySection.includes('/es/numismatica/500-pesos/2010/') &&
      raritySection.includes('Numista · N.º 2722') &&
      raritySection.includes('World Coins Catalog'),
    `rows ${(raritySection.match(/class="rarity-row"/g) || []).length} vs known denominations ${knownDenoms}`,
  );
  assert(
    '[built] rarity index exposes denominations without mintage as non-ranked rows',
    missingDenoms.length === 0 ||
      (raritySection.includes('rarity-row--missing') &&
        raritySection.includes('no entra al ranking porque ninguna de las fuentes consultadas publica su acuñación') &&
        raritySection.includes('/es/numismatica/500-pesos/')),
  );

  const p500 = read('dist/es/numismatica/500-pesos/index.html') || '';
  assert(
    '[built] $500 charts all 18 years with per-year sources and no missing-data list',
    (p500.match(/class="chart-row"/g) || []).length === knownBySlug['500-pesos'] &&
      knownBySlug['500-pesos'] === 18 &&
      missingBySlug['500-pesos'] === 0 &&
      !p500.includes('chart-missing') &&
      !p500.includes('chart-empty') &&
      p500.includes('Fuentes de acuñación del gráfico:') &&
      p500.includes('Fuente: Numista · N.º 2722') &&
      p500.includes('Fuente: BCCh · resp. 106/2026') &&
      p500.includes('Solo la variedad de fecha grande (5,2 mm)') &&
      p500.includes('<title>Moneda de $500 de Chile por año: acuñación y variantes | Tooltician</title>') &&
      p500.includes('acuñación publicada en 18 de 18 fichas') &&
      (p500.match(/>Ver ficha</g) || []).length === knownBySlug['500-pesos'] + missingBySlug['500-pesos'],
  );

  const p100 = read('dist/es/numismatica/100-pesos/index.html') || '';
  const missing100 = missingBySlug['100-pesos'];
  assert(
    '[built] partial-mintage denomination charts only years with data and lists missing years',
    (p100.match(/class="chart-row"/g) || []).length === knownBySlug['100-pesos'] &&
      p100.includes('chart-missing') &&
      p100.includes(`Sin dato en la fuente (${missing100} ${missing100 === 1 ? 'año' : 'años'})`) &&
      p100.includes('No se estiman ni se grafican.'),
    `rows ${(p100.match(/class="chart-row"/g) || []).length} vs known ${knownBySlug['100-pesos']}`,
  );

  const ficheCards = read('dist/es/numismatica/10-pesos/1985/index.html') || '';
  assert(
    '[built] ficha values table has caption, scoped headers and data-label cells for mobile cards',
    ficheCards.includes('<caption class="visually-hidden"') &&
      ficheCards.includes('Valores referenciales por variante y grado de conservación para $10 de 1985.') &&
      (ficheCards.match(/<th scope="col"/g) || []).length === 6 &&
      /<th scope="row"/.test(ficheCards) &&
      ['Acuñación', 'Ceca', 'Ref. UNC', 'Ref. XF', 'Ref. VF'].every((label) =>
        ficheCards.includes(`data-label="${label}"`),
      ),
  );

  const noMintageFiche = read('dist/es/numismatica/100-pesos/2022/index.html') || '';
  assert(
    '[built] fiche without mintage uses honest heading/description and explains the gap',
    /<h1[^>]*>\$100 de 2022: variantes y valor referencial<\/h1>/.test(noMintageFiche) &&
      noMintageFiche.includes('<title>Moneda de $100 2022: variantes y valor referencial | Tooltician</title>') &&
      noMintageFiche.includes('mintage-missing') &&
      noMintageFiche.includes('Las fuentes consultadas no publican la cantidad acuñada de este año') &&
      noMintageFiche.includes('no publican la acuñación de este año'),
  );
  const mintageFiche = read('dist/es/numismatica/10-pesos/1985/index.html') || '';
  assert(
    '[built] fiche with mintage keeps mintage heading and omits the missing-data note',
    mintageFiche.includes('$10 de 1985: acuñación y valor referencial') &&
      mintageFiche.includes('<title>Moneda de $10 1985: acuñación, variantes y valor | Tooltician</title>') &&
      !mintageFiche.includes('mintage-missing') &&
      mintageFiche.includes('data-mintage-source="wcc"') &&
      !mintageFiche.includes('Fuente: World Coins Catalog') &&
      !mintageFiche.includes('Acuñación oficial —'),
  );
  const answerFactsIdx = mintageFiche.indexOf('class="verdict-facts"');
  const introIdx = mintageFiche.indexOf('De la gran moneda plateada');
  const tableCaptionIdx = mintageFiche.indexOf('Valores referenciales por variante y grado');
  assert(
    '[built] year fiche answers first: verdict facts precede the denomination intro and the values table',
    answerFactsIdx > 0 &&
      introIdx > answerFactsIdx &&
      tableCaptionIdx > introIdx &&
      mintageFiche.includes('Ref. UNC') &&
      mintageFiche.includes('≈ $14.500') &&
      mintageFiche.includes('US$ 14,09') &&
      mintageFiche.includes('400.000') &&
      mintageFiche.includes('Variantes') &&
      chiiePage.includes('Acuñación · tipo común') &&
      chiiePage.includes('10.000.000'),
  );
  const fiche10_2023 = read('dist/es/numismatica/10-pesos/2023/index.html') || '';
  const fiche50_2023 = read('dist/es/numismatica/50-pesos/2023/index.html') || '';
  const fiche500_2023 = read('dist/es/numismatica/500-pesos/2023/index.html') || '';
  const fiche100_2025 = read('dist/es/numismatica/100-pesos/2025/index.html') || '';
  assert(
    '[built] BCCh-sourced fichas show explicit source, precision note and sourced share text',
    fiche10_2023.includes('data-mintage-source="bcch-ta-106-2026"') &&
      fiche10_2023.includes('261.100.000') &&
      fiche10_2023.includes('Fuente: BCCh · resp. 106/2026') &&
      fiche10_2023.includes('Acuñación oficial — Banco Central de Chile, respuesta N.º 106/2026 (Ley 20.285)') &&
      fiche10_2023.includes('Cifra informada en millones de piezas con un decimal (±50.000)') &&
      fiche10_2023.includes('fuente: BCCh · resp. 106/2026') &&
      fiche50_2023.includes('24.000.000') &&
      fiche500_2023.includes('34.000.000') &&
      fiche100_2025.includes('data-mintage-source="bcch-centenario-2025"') &&
      fiche100_2025.includes('Fuente: BCCh · centenario 2025'),
  );
  const fiche1_1992 = read('dist/es/numismatica/1-peso/1992/index.html') || '';
  const fiche50_2008 = read('dist/es/numismatica/50-pesos/2008/index.html') || '';
  const fiche10_2014 = read('dist/es/numismatica/10-pesos/2014/index.html') || '';
  assert(
    '[built] Numista-sourced mintages show source + variant notes and mixed fichas keep null rows honest',
    fiche1_1992.includes('Sin dato en la fuente') &&
      fiche1_1992.includes('data-mintage-source="numista-1866"') &&
      fiche1_1992.includes('167.250.000') &&
      fiche1_1992.includes('Fuente: Numista · N.º 1866') &&
      fiche1_1992.includes('Acuñación de catálogo secundario — Numista (ficha del tipo N.º 1866)') &&
      fiche1_1992.includes('fuente: Numista · N.º 1866') &&
      fiche50_2008.includes('data-mintage-source="numista-2834"') &&
      fiche50_2008.includes('Solo la variedad de fecha estrecha sin letra en el hombro') &&
      fiche50_2008.includes('Acuñación de catálogo secundario — Numista (ficha del tipo N.º 2834)') &&
      fiche10_2014.includes('Total del año en Numista: incluye las variantes de Países Bajos y de Santiago') &&
      !fiche10_2014.includes('Acuñación oficial —'),
  );
  const p10 = read('dist/es/numismatica/10-pesos/index.html') || '';
  assert(
    '[built] denomination pages mark per-year sources, variant notes and chart provenance',
    (p10.match(/class="chart-row"/g) || []).length === knownBySlug['10-pesos'] &&
      p10.includes('Fuentes de acuñación del gráfico:') &&
      p10.includes('catálogo secundario Numista (fichas N.º 2842, N.º 2756)') &&
      p10.includes('Banco Central de Chile, respuesta N.º 106/2026 (Ley 20.285)') &&
      p10.includes('Fuente: Numista · N.º 2756') &&
      p10.includes('Fuente: Numista · N.º 2842') &&
      p10.includes('Fuente: BCCh · resp. 106/2026') &&
      p10.includes('Total del año en Numista: incluye las variantes de Países Bajos y de Santiago') &&
      p10.includes(
        `Cobertura de acuñación: ${knownBySlug['10-pesos']} de ${knownBySlug['10-pesos'] + missingBySlug['10-pesos']} fichas`,
      ),
  );
  const metodologia = read('dist/es/numismatica/metodologia/index.html') || '';
  assert(
    '[built] methodology documents live coverage per denomination and all mintage sources',
    metodologia.includes('Cobertura de acuñación') &&
      metodologia.includes(`${entriesWithMintage.length} de ${entries.length} fichas`) &&
      metodologia.includes('$500: 18 de 18') &&
      metodologiaText.includes('respuesta N.º 106/2026') &&
      metodologiaText.includes('Ley 20.285') &&
      metodologiaText.includes('24 de marzo de 2026') &&
      metodologiaText.includes('totales oficiales por denominación y año calendario') &&
      metodologiaText.includes('catálogo secundario Numista') &&
      metodologiaText.includes('consultada el 17 de diciembre de 2026 mediante su API pública v3') &&
      metodologiaText.includes(`${entriesWithWccMintage.length} incluyen cifras de World Coins Catalog`) &&
      metodologiaText.includes(`${entriesWithNumistaMintage.length} de Numista`) &&
      metodologiaText.includes(
        `${entriesWithBcchTaMintage.length + entriesWithBcchCentenarioMintage.length} de fuentes oficiales del Banco Central de Chile`,
      ) &&
      metodologiaText.includes('aún no tienen ficha aquí'),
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

  const subnavLinks = (rel) => {
    const block = ((read(rel) || '').match(/<nav class="num-subnav"[\s\S]*?<\/nav>/) || [''])[0];
    return [...block.matchAll(/<a class="num-subnav__link" href="([^"]+)"([^>]*)>([^<]+)<\/a>/g)].map((m) => ({
      href: m[1],
      active: m[2].includes('aria-current="page"'),
      label: m[3].trim(),
    }));
  };
  const navChecks = [
    ['dist/es/numismatica/index.html', 'Catálogo'],
    ['dist/es/numismatica/1-peso/index.html', 'Catálogo'],
    ['dist/es/numismatica/50-pesos/2008/index.html', 'Catálogo'],
    ['dist/es/numismatica/identificar/index.html', 'Identificar'],
    ['dist/es/numismatica/errores/index.html', 'Errores'],
    ['dist/es/numismatica/conservacion/index.html', 'Conservación'],
    ['dist/es/numismatica/glosario/index.html', 'Glosario'],
    ['dist/es/numismatica/metodologia/index.html', 'Metodología'],
  ];
  const navResults = navChecks.map(([rel, activeLabel]) => {
    const links = subnavLinks(rel);
    return { rel, count: links.length, activeLabel: links.find((l) => l.active)?.label, expected: activeLabel };
  });
  assert(
    '[built] every numismatica page type renders the same six-link subnav with exactly one active section',
    navResults.every((r) => r.count === 6 && r.activeLabel === r.expected),
    JSON.stringify(navResults.filter((r) => r.count !== 6 || r.activeLabel !== r.expected)),
  );
  assert(
    '[built] primary navbar is consistent across pages (only Numismática section item)',
    navChecks.every(([rel]) => {
      const block = ((read(rel) || '').match(/<nav class="navbar"[\s\S]*?<\/nav>/) || [''])[0];
      const labels = [...block.matchAll(/<a class="navbar__link" href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => m[2].trim());
      return JSON.stringify(labels) === JSON.stringify(['Numismática']);
    }),
  );

  const identPage = read('dist/es/numismatica/identificar/index.html') || '';
  const identJsBuilt = read('dist/assets/js/numismatica-identifier.js') || '';
  assert(
    '[built] identifier page starts collapsed and exposes exact type anchors + show-all toggle',
    identPage.includes('data-collapse-until-filtered="true"') &&
      identPage.includes('data-id-toggle') &&
      identPage.includes('Ver los 24 tipos') &&
      identPage.includes('href="/es/numismatica/1-peso/#3381-1-peso"') &&
      identPage.includes('Ver ficha del tipo') &&
      identJsBuilt.includes('data-id-toggle') &&
      identJsBuilt.includes('expanded = !expanded') &&
      (read('dist/es/numismatica/1-peso/index.html') || '').includes('id="3381-1-peso"'),
  );
  assert(
    '[built] identifier toggle exposes aria-controls/aria-expanded matching its list id',
    identPage.includes('aria-controls="page-list"') &&
      identPage.includes('aria-expanded="false"') &&
      identPage.includes('id="page-list"'),
  );
  assert(
    '[built] identificar adds an h2 tips heading before the h3 tip cards',
    /<h2 class="tips-title[^>]*>Cómo confirmar el tipo<\/h2>/.test(identPage) &&
      identPage.indexOf('tips-title') < identPage.indexOf('tips-grid'),
  );
  const esHome = read('dist/es/index.html') || '';
  assert(
    '[built] ES-only numismatica pages hide the language switch while global ES pages keep a label-in-name switch',
    !hub.includes('<a class="navbar__lang-switch"') &&
      !erroresPage.includes('<a class="navbar__lang-switch"') &&
      !identPage.includes('<a class="navbar__lang-switch"') &&
      esHome.includes('<a class="navbar__lang-switch"') &&
      esHome.includes('EN — Cambiar a inglés'),
  );
  assert(
    '[built] errors photo <img> tags carry native width/height',
    /<img[^>]*width="800"[^>]*height="465"/.test(erroresPage) &&
      /<img[^>]*width="1200"[^>]*height="860"/.test(erroresPage),
  );
  assert(
    '[built] error photo sources expose responsive 480w/800w srcset and sizes',
    erroresPage.includes('/images/numismatica/errores/resp/brockage-ejemplo-eduardoiii-480.avif 480w') &&
      erroresPage.includes('/images/numismatica/errores/resp/brockage-ejemplo-eduardoiii-480.webp 480w') &&
      erroresPage.includes('/images/numismatica/errores/resp/cospel-equivocado-ejemplo-india-800.avif 800w') &&
      erroresPage.includes('sizes="(max-width: 720px) 92vw, 560px"'),
  );
  assert(
    '[built] errors page renders the sticky index bar with case and section anchors',
    erroresPage.includes('class="error-index-bar"') &&
      erroresPage.includes('aria-label="Índice de errores"') &&
      erroresPage.includes('href="#chiie"') &&
      erroresPage.includes('href="#tipos-errores"') &&
      erroresPage.includes('href="#no-es-error"'),
  );

  const ogExpected = [
    'hub',
    'identificar',
    'errores',
    'conservacion',
    'glosario',
    'metodologia',
    ...denominations.map((d) => d.slug),
    ...entries.map((e) => `${e.denomination.slug}-${e.year}`),
  ];
  const ogDir = join(ROOT, 'dist/og/numismatica');
  const ogFiles = existsSync(ogDir) ? readdirSync(ogDir) : [];
  const ogMissing = ogExpected.filter((slug) => !ogFiles.includes(`${slug}.jpg`));
  assert(
    '[built] static OG JPEGs exist for hub, sections, denominations and all 208 year fichas',
    ogMissing.length === 0 && ogFiles.length === ogExpected.length,
    `found ${ogFiles.length}/${ogExpected.length}; missing ${ogMissing.slice(0, 4).join(', ')}`,
  );
  const ogMetaChecks = [];
  for (const slug of ['hub', 'errores', '100-pesos', '50-pesos-2008', '1-peso-1976']) {
    const file = join(ogDir, `${slug}.jpg`);
    if (!existsSync(file)) {
      ogMetaChecks.push(`${slug}: missing`);
      continue;
    }
    const meta = await sharp(file).metadata();
    if (meta.format !== 'jpeg' || meta.width !== 1200 || meta.height !== 630) {
      ogMetaChecks.push(`${slug}: ${meta.format} ${meta.width}x${meta.height}`);
    }
    if (readFileSync(file).length > 150 * 1024) ogMetaChecks.push(`${slug}: >150KB`);
  }
  assert(
    '[built] OG cards are 1200x630 JPEG under 150KB',
    ogMetaChecks.length === 0,
    ogMetaChecks.join('; '),
  );
  const fiche1976 = read('dist/es/numismatica/1-peso/1976/index.html') || '';
  assert(
    '[built] hub, denomination, ficha and section pages point og:image/twitter:image to their own JPEG with alt text',
    hub.includes('property="og:image" content="https://tooltician.com/og/numismatica/hub.jpg"') &&
      hub.includes('property="og:image:type" content="image/jpeg"') &&
      hub.includes('property="og:image:alt" content="Numismática de Chile en Tooltician') &&
      hub.includes('name="twitter:image" content="https://tooltician.com/og/numismatica/hub.jpg"') &&
      denom100.includes('content="https://tooltician.com/og/numismatica/100-pesos.jpg"') &&
      fiche1976.includes('content="https://tooltician.com/og/numismatica/1-peso-1976.jpg"') &&
      fiche1976.includes('content="Moneda de $1 de 1976: valor referencial y datos de catálogo"') &&
      chiiePage.includes('content="https://tooltician.com/og/numismatica/50-pesos-2008.jpg"') &&
      chiiePage.includes('content="Moneda de $50 de 2008: tipo común y variante con error CHIIE"') &&
      erroresPage.includes('content="https://tooltician.com/og/numismatica/errores.jpg"'),
  );
  assert(
    '[built] non-numismatica pages keep the default PNG OG card',
    esHome.includes('/assets/images/og-card-es.png') &&
      esHome.includes('property="og:image:type" content="image/png"'),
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
