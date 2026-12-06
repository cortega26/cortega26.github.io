import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { prototypeOnlyRoutes, routeGroups } from '../src/data/routes.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const route = '/es/remote-fit-report/';
const pagePath = path.join(root, 'src/pages/es/remote-fit-report/index.astro');
const prototype = prototypeOnlyRoutes.find((item) => item.id === 'remote-fit-report');

assert.deepEqual(prototype, { id: 'remote-fit-report', path: route }, 'Proposal stays in the prototype route inventory');
assert.ok(!routeGroups.some((group) => Object.values(group.paths).includes(route)), 'Proposal stays out of indexable route groups');
assert.ok(existsSync(pagePath), 'Spanish proposal page exists');

const page = readFileSync(pagePath, 'utf8');
assert.match(page, /robots="noindex,nofollow,noarchive"/, 'Proposal is hidden from search until launch');
assert.match(page, /alternates=\{\[\]\}/, 'Proposal does not claim homepage hreflang alternates');
assert.match(page, /Remote Fit Report/, 'Uses the approved product name');
assert.match(page, /8–12/, 'Shows the proposed report scope');
assert.match(page, /US\$19/, 'Shows the proposed founding price');
assert.match(page, /US\$29/, 'Shows the proposed standard price');
assert.match(page, /72 horas/, 'Shows the proposed turnaround');
assert.match(page, /30 días/i, 'Shows the proposed action plan duration');
assert.match(page, /info@tooltician\.com/, 'Uses the confirmed support contact');
assert.match(page, /No envíes tu CV por correo/, 'Does not invite sending a CV by email');
assert.doesNotMatch(page, /tally\.so|paypal\.com/i, 'Does not publish an unverified intake or payment link');

const builtPath = path.join(root, 'dist/es/remote-fit-report/index.html');
if (existsSync(builtPath)) {
  const built = readFileSync(builtPath, 'utf8');
  assert.match(built, /<meta name="robots" content="noindex,nofollow,noarchive"/, 'Built page keeps noindex');
  assert.match(built, /<link rel="canonical" href="https:\/\/tooltician\.com\/es\/remote-fit-report\/"/, 'Built canonical is correct');
  assert.match(built, /info@tooltician\.com/, 'Built CTA keeps the confirmed support address');
}

console.log('Remote Fit Report proposal: copy, privacy CTA, prototype route and noindex PASS');
