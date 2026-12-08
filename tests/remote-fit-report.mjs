import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { alternatesFor, prototypeOnlyRoutes, routeGroups } from '../src/data/routes.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const expectedRoutes = [
  { id: 'remote-fit-report:en', path: '/en/remote-fit-report/' },
  { id: 'remote-fit-report:es', path: '/es/remote-fit-report/' },
];
const prototypes = prototypeOnlyRoutes.filter(({ id }) => id.startsWith('remote-fit-report:'));
const componentPath = path.join(root, 'src/components/RemoteFitReportPage.astro');
const component = readFileSync(componentPath, 'utf8');

assert.deepEqual(
  prototypes.map(({ id, path: route }) => ({ id, path: route })),
  expectedRoutes,
  'Both proposal routes stay in the prototype inventory',
);
assert.deepEqual(alternatesFor('remote-fit-report'), [
  { hreflang: 'en', href: 'https://tooltician.com/en/remote-fit-report/' },
  { hreflang: 'es', href: 'https://tooltician.com/es/remote-fit-report/' },
  { hreflang: 'x-default', href: 'https://tooltician.com/en/remote-fit-report/' },
], 'Localized prototypes have reciprocal alternates without joining indexable groups');
for (const { path: route } of expectedRoutes) {
  assert.ok(!routeGroups.some((group) => Object.values(group.paths).includes(route)), `${route} stays out of indexable route groups`);
}
assert.match(component, /robots="noindex,nofollow,noarchive"/, 'Proposal stays hidden from search until launch');
assert.match(component, /alternates=\{alternatesFor\('remote-fit-report'\)\}/, 'Proposal uses canonical localized alternates');
assert.match(component, /US\$39/, 'Shows the pilot price');
assert.match(component, /at least four|Al menos cuatro/i, 'Sets the minimum coverage condition');
assert.match(component, /three business days|tres días hábiles/i, 'Defines the proposed delivery window');
assert.match(component, /30 days|30 días/i, 'States the approved manual CV deletion period');
assert.match(component, /info@tooltician\.com/, 'Uses the confirmed support contact');
assert.match(component, /https:\/\/tally\.so\/r\/5X1y9v/, 'Uses the confirmed no-CV coverage intake');
assert.match(component, /Do not attach your CV|No adjuntes el CV/i, 'Does not request a CV in the first contact');
assert.doesNotMatch(component, /US\$19|US\$29|8–12|72 horas|paypal\.com/i, 'Removes stale offer terms and unverified payment links');
assert.doesNotMatch(component, /data-contact-intent="coverage_inquiry"/, 'Does not emit an unsupported analytics contact type');

for (const { id, path: route } of expectedRoutes) {
  const lang = id.endsWith(':en') ? 'en' : 'es';
  const pagePath = path.join(root, `src/pages/${lang}/remote-fit-report/index.astro`);
  assert.ok(existsSync(pagePath), `${lang} proposal page exists`);
  const source = readFileSync(pagePath, 'utf8');
  assert.ok(source.includes(`/${lang}/remote-fit-report/`), `${lang} page canonical path is localized`);

  const builtPath = path.join(root, `dist/${lang}/remote-fit-report/index.html`);
  if (existsSync(builtPath)) {
    const built = readFileSync(builtPath, 'utf8');
    assert.match(built, /<meta name="robots" content="noindex,nofollow,noarchive"/, `${lang} page keeps noindex`);
    assert.match(built, new RegExp(`<link rel="canonical" href="https://tooltician\\.com/${lang}/remote-fit-report/"`), `${lang} canonical is correct`);
    const title = /<title>([^<]+)<\/title>/.exec(built)?.[1] ?? '';
    const description = /<meta name="description" content="([^"]+)"/.exec(built)?.[1] ?? '';
    assert.ok(title.length > 0 && title.length <= 65, `${lang} title is present and within 65 characters`);
    assert.ok(description.length >= 120 && description.length <= 170, `${lang} description is 120–170 characters`);
    assert.match(built, /https:\/\/tally\.so\/r\/5X1y9v/, `${lang} CTA points to the coverage intake`);
    assert.match(built, /info@tooltician\.com/, `${lang} footer uses support contact`);
    for (const { hreflang, href } of alternatesFor('remote-fit-report')) {
      assert.ok(built.includes(`<link rel="alternate" hreflang="${hreflang}" href="${href}"`), `${lang} emits reciprocal ${hreflang} alternate`);
    }
    assert.doesNotMatch(built, /carlos-ortega-resume/i, `${lang} proposal hides the unrelated owner CV link`);
  }
}

const sitemapPath = path.join(root, 'dist/sitemap-0.xml');
if (existsSync(sitemapPath)) {
  const sitemap = readFileSync(sitemapPath, 'utf8');
  assert.doesNotMatch(sitemap, /\/(?:en|es)\/remote-fit-report\//, 'Proposal routes stay out of the sitemap');
}

console.log('Remote Fit Report proposal: bilingual routes, noindex, offer, intake and privacy PASS');
