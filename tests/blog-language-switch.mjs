// Regression: the language switch must open the equivalent blog page, not the home page.
// Run against Astro's built HTML. Also verifies reciprocal canonical/hreflang pairs.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const origin = 'https://tooltician.com';
const pairs = [
  { es: '/blog/', en: '/en/blog/', esHeading: 'Construir. Medir. Comprobar.', enHeading: 'Build. Measure. Verify.' },
  { es: '/blog/python-313-vs-314-vs-315/', en: '/en/blog/python-313-vs-314-vs-315/', esHeading: '¿De verdad gana el más nuevo?', enHeading: 'Does newer really mean faster?' },
  { es: '/blog/python-a-rust-ai-publicist/', en: '/en/blog/python-a-rust-ai-publicist/', esHeading: 'Python a Rust: medimos un caso de AI Publicist', enHeading: 'Python to Rust: We Measured AI Publicist' },
];

function attribute(html, name) {
  return new RegExp('\\b' + name + '="([^"]+)"').exec(html)?.[1];
}
function readPage(path) {
  const file = join(root, 'dist', path.slice(1), 'index.html');
  assert.ok(existsSync(file), `Built page missing: ${path}`);
  return readFileSync(file, 'utf8');
}
let checks = 0;
for (const pair of pairs) {
  for (const [lang, path, target, heading] of [
    ['es', pair.es, pair.en, pair.esHeading],
    ['en', pair.en, pair.es, pair.enHeading],
  ]) {
    const html = readPage(path);
    assert.match(html, new RegExp(`<html[^>]*lang="${lang}"`), `${path}: wrong document language`);
    assert.ok(html.includes(heading), `${path}: missing translated heading`);
    assert.ok(html.includes(`<link rel="canonical" href="${origin}${path}"`), `${path}: incorrect canonical`);
    for (const [code, alternatePath] of [['es', pair.es], ['en', pair.en], ['x-default', pair.es]]) {
      assert.ok(html.includes(`hreflang="${code}" href="${origin}${alternatePath}"`),
        `${path}: missing hreflang=${code} for ${alternatePath}`);
    }
    const switchTags = [...html.matchAll(/<a\b[^>]*data-language-preference="(?:en|es)"[^>]*>/g)].map(match => match[0]);
    assert.equal(switchTags.length, 2, `${path}: expected navbar and footer language switches`);
    for (const anchor of switchTags) {
      assert.equal(attribute(anchor, 'href'), target, `${path}: language switch does not keep page context`);
      assert.equal(attribute(anchor, 'hreflang'), lang === 'es' ? 'en' : 'es', `${path}: wrong target language`);
    }
    checks++;
  }
}
const englishArticle = readPage('/en/blog/python-313-vs-314-vs-315/');
for (const required of [
  '14 workloads', '18,144 internal samples', 'The statistical detail',
  '0.25', '1.0', 'Data, source code and reproduction',
  'consolidado.json', 'resumen_multisesion.csv',
]) {
  assert.ok(englishArticle.includes(required), `English article missing substantive content: ${required}`);
}
const rustEnglishArticle = readPage('/en/blog/python-a-rust-ai-publicist/');
for (const required of ['20 brands', '100,000 variants', '0.5%', 'full results JSON']) {
  assert.ok(rustEnglishArticle.toLowerCase().includes(required.toLowerCase()),
    `Rust evaluation article missing: ${required}`);
}
const rustSpanishArticle = readPage('/blog/python-a-rust-ai-publicist/');
for (const required of ['20 marcas', '100.000 variantes', '0,5%', 'Resultados completos en JSON']) {
  assert.ok(rustSpanishArticle.includes(required), `Rust evaluation article missing: ${required}`);
}
const spanishArticle = readPage('/blog/python-313-vs-314-vs-315/');
function countTableRows(html) {
  const tableBody = /<tbody\b[^>]*>([\s\S]*?)<\/tbody>/.exec(html)?.[1];
  assert.ok(tableBody, 'Benchmark table body must be present');
  return (tableBody.match(/<tr(?:\s|>)/g) || []).length;
}
assert.equal(countTableRows(englishArticle), 14,
  'English comparison table must contain all 14 workloads');
assert.equal(countTableRows(spanishArticle), 14,
  'Spanish comparison table must contain all 14 workloads');
// The chart explicitly excludes only three workloads. Compare the rendered
// chart against the rendered table to guard bilingual coverage and precision.
function verifyBenchmarkChart(html, lang, startupWithoutSite) {
  const tableBody = /<tbody\b[^>]*>([\s\S]*?)<\/tbody>/.exec(html)?.[1];
  const cells = [...tableBody.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)]
    .map(match => [...match[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)]
      .map(cell => cell[1].trim()));
  const excluded = new Set(['Base32', 'Base64', startupWithoutSite]);
  const expected = cells.filter(row => !excluded.has(row[0]))
    .map(row => [row[0], row[4]]);
  const names = [...html.matchAll(/class="blog-chart__name"[^>]*>([^<]+)<\/span>/g)]
    .map(match => match[1].trim());
  const values = [...html.matchAll(/class="blog-chart__value(?: [^"]*)?"[^>]*>([^<]+)<\/span>/g)]
    .map(match => match[1].trim());
  assert.equal(cells.length, 14, `${lang}: expected 14 table rows`);
  assert.equal(expected.length, 11, `${lang}: expected exactly three exclusions`);
  assert.equal(names.length, expected.length, `${lang}: chart must contain all nonexcluded workloads`);
  assert.ok(html.includes(lang === 'es' ? '11 de 14 cargas' : '11 of 14 workloads'),
    `${lang}: chart caption must state the included workload count`);
  assert.equal(values.length, names.length, `${lang}: every bar must have a value`);
  assert.equal(new Set(names).size, names.length, `${lang}: duplicate bar`);
  assert.deepEqual(new Map(names.map((name, i) => [name, values[i]])),
    new Map(expected), `${lang}: labels and values must match the table exactly`);
}
verifyBenchmarkChart(englishArticle, 'en', 'Startup without site');
verifyBenchmarkChart(spanishArticle, 'es', 'Arranque sin site');
console.log(`PASS: ${checks} localized pages, reciprocal links, hreflang, benchmark tables and charts.`);
