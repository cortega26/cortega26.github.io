// Behavioral funnel tests: single-submit intake + portfolio filters.
//
// Why: static string-match checks cannot catch behavioral regressions such as
// the pre-008 double-POST (two submit handlers on #contact-form both firing).
// These tests run against a real preview server with a real browser.
//
//   node tests/behavioral.mjs   # starts its own preview daemon on a per-run
//                             # port, polls until it serves this worktree's
//                             # dist byte-for-byte, runs, stops the daemon.
//
// Never assumes a server is already running and never leaves one behind.
// Formspree is ALWAYS intercepted and mocked — this script never hits prod.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';

// Astro's `preview` command spawns a detached daemon (one per project) and the
// launcher exits immediately. A fixed port can therefore be answered by a
// stale daemon or by another worktree's server, silently testing the wrong
// build. Each run uses its own port, clears any leftover daemon for this
// project first, and refuses to run against a server whose /en/ body does not
// byte-match this worktree's dist/en/index.html.
const PORT = await new Promise((resolve, reject) => {
  const server = createServer();
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => {
    const address = server.address();
    const port = typeof address === 'object' && address ? address.port : null;
    server.close((error) => error ? reject(error) : resolve(port));
  });
});
// Explicit IPv4 loopback: Linux containers may resolve localhost to ::1 while
// Astro binds on IPv4, causing false preview-start timeouts.
const BASE = `http://127.0.0.1:${PORT}`;
const START_TIMEOUT_MS = 30000;
const NPM = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function stopPreviewDaemon() {
  spawnSync(NPM, ['run', 'preview', '--', 'stop'], { stdio: 'ignore' });
}

const failures = [];
const fail = (name, detail = '') => {
  failures.push(name);
  console.error(`✗ ${name}${detail ? `\n    → ${detail}` : ''}`);
};
const ok = (name) => console.log(`✓ ${name}`);

function startPreview() {
  return new Promise((resolve, reject) => {
    stopPreviewDaemon();
    const indexPath = resolvePath('dist/en/index.html');
    if (!existsSync(indexPath)) {
      reject(new Error(`dist/en/index.html missing — run 'npx --no-install astro build' first`));
      return;
    }
    const expectedBody = readFileSync(indexPath, 'utf8');
    const child = spawn(NPM, ['run', 'preview', '--', '--host', '127.0.0.1', '--port', String(PORT)], {
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: process.platform !== 'win32',
    });
    let settled = false;
    const out = [];
    child.stdout?.on('data', (d) => out.push(String(d)));
    child.stderr?.on('data', (d) => out.push(String(d)));
    child.on('error', (err) => {
      if (!settled) {
        settled = true;
        reject(new Error(`preview spawn failed: ${err.message}`));
      }
    });
    // Poll BASE/en/ until it serves this worktree's dist byte-for-byte.
    const deadline = Date.now() + START_TIMEOUT_MS;
    const poll = async () => {
      try {
        const res = await fetch(`${BASE}/en/`);
        if (res.ok) {
          const body = await res.text();
          if (body !== expectedBody) {
            if (!settled) {
              settled = true;
              stopPreviewDaemon();
              reject(new Error(
                `a preview server on port ${PORT} is serving a different build ` +
                `(stale or foreign daemon). Expected this worktree's dist/en/index.html — ` +
                `stop that server and re-run.`
              ));
            }
            return;
          }
          if (!settled) {
            settled = true;
            resolve(child);
          }
          return;
        }
      } catch {
        // not up yet
      }
      if (Date.now() >= deadline) {
        if (!settled) {
          settled = true;
          try {
            if (process.platform !== 'win32' && child.pid) process.kill(-child.pid, 'SIGTERM');
            else child.kill('SIGTERM');
          } catch { /* already dead */ }
          stopPreviewDaemon();
          reject(new Error(`preview did not serve ${BASE}/en/ within ${START_TIMEOUT_MS / 1000}s. Output:\n${out.join('').slice(-2000)}`));
        }
        return;
      }
      setTimeout(poll, 500);
    };
    poll();
  });
}

// GA4's gtag() stub (inlined in BaseLayout) pushes straight into
// window.dataLayer regardless of whether the external gtag.js script ever
// loads, so capturing dataLayer is sufficient to assert the analytics
// lifecycle fired — no real network call to googletagmanager.com required.
async function mockGtagAndFormspree(page, { formspreeStatus = 200 } = {}) {
  let postAttempts = 0;
  const postBodies = [];
  await page.route('**/formspree.io/**', async (route) => {
    postAttempts++;
    postBodies.push(route.request().postData() || '');
    await route.fulfill({
      status: formspreeStatus,
      contentType: 'application/json',
      body: formspreeStatus < 300 ? '{}' : '{"error":"mock failure"}',
    });
  });
  // Stub the external gtag.js load itself (never hit real Google servers in tests).
  await page.route('**/googletagmanager.com/**', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
  });
  const getPost = () => postAttempts;
  return { getPostAttempts: getPost, getPostBodies: () => postBodies };
}

async function fillIntakeForm(page) {
  await page.locator('#contact-form').scrollIntoViewIfNeeded();
  await page.locator('#contact-name').fill('Behavioral Test');
  await page.locator('#contact-email').fill('test@example.com');
  await page.locator('#contact-message').fill('Every Friday we copy numbers from several systems into Excel and reconcile them by hand.');

  // The generic homepage intake intentionally has no qualification select.
  // Service-specific forms still do, so keep this helper compatible with both
  // shapes instead of making the E2E contract depend on #contact-goal.
  const goal = page.locator('#contact-goal');
  if (await goal.count()) {
    const goalValue = await goal.locator('option').evaluateAll((opts) => {
      const found = opts.map((o) => o.value).find((v) => v && v.trim() !== '');
      return found || null;
    });
    if (!goalValue) return false;
    await goal.selectOption({ value: goalValue });
  }
  return true;
}

async function testValidationErrors(browser) {
  const label = 'invalid submit shows per-field errors, an error summary, and focuses the first invalid field';
  const context = await browser.newContext();
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  const { getPostAttempts } = await mockGtagAndFormspree(page);
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });

  // 1) Empty submit: no POST, focus on the first invalid field, per-field
  //    error wired via aria-describedby, summary visible, no banners.
  await page.locator('#contact-form button[type="submit"]').click();
  await page.waitForTimeout(200);
  const empty = await page.evaluate(() => {
    const name = document.querySelector('#contact-name');
    const errorId = name ? name.getAttribute('aria-describedby') : null;
    const errorEl = errorId ? document.getElementById(errorId) : null;
    const summary = document.querySelector('#contact-form .intake-form__summary');
    return {
      focusedId: document.activeElement ? document.activeElement.id : null,
      nameInvalid: name ? name.getAttribute('aria-invalid') : null,
      errorVisible: errorEl ? !errorEl.hidden && errorEl.offsetParent !== null : false,
      errorText: errorEl ? errorEl.textContent.trim() : '',
      summaryVisible: summary ? !summary.hidden : false,
      successShown: document.querySelectorAll('#contact-form .intake-form__success.show').length,
      errorBannerShown: document.querySelectorAll('#contact-form .intake-form__error.show').length,
    };
  });
  const postsAfterEmpty = getPostAttempts();

  // 2) Invalid email: the email field gets its own message and the focus.
  await page.locator('#contact-name').fill('Behavioral Test');
  await page.locator('#contact-email').fill('not-an-email');
  await page.locator('#contact-message').fill('brief');
  const goalValue = await page.locator('#contact-goal option').evaluateAll((opts) => {
    const found = opts.map((o) => o.value).find((v) => v && v.trim() !== '');
    return found || null;
  });
  if (goalValue) await page.locator('#contact-goal').selectOption({ value: goalValue });
  await page.locator('#contact-form button[type="submit"]').click();
  await page.waitForTimeout(200);
  const emailState = await page.evaluate(() => {
    const email = document.querySelector('#contact-email');
    const errorId = email ? email.getAttribute('aria-describedby') : null;
    const errorEl = errorId ? document.getElementById(errorId) : null;
    return {
      focusedId: document.activeElement ? document.activeElement.id : null,
      emailInvalid: email ? email.getAttribute('aria-invalid') : null,
      errorVisible: errorEl ? !errorEl.hidden && errorEl.offsetParent !== null : false,
      errorText: errorEl ? errorEl.textContent.trim() : '',
    };
  });
  const postsAfterInvalidEmail = getPostAttempts();

  // 3) A valid submit still sends exactly one POST and shows success.
  if (!(await fillIntakeForm(page))) {
    fail(label, '#contact-goal has no real (non-empty) option');
    await context.close();
    return;
  }
  await page.locator('#contact-form button[type="submit"]').click();
  let successVisible = false;
  try {
    await page.locator('#contact-form .intake-form__success.show').waitFor({ state: 'visible', timeout: 5000 });
    successVisible = true;
  } catch {
    successVisible = false;
  }
  const postAttempts = getPostAttempts();

  if (postsAfterEmpty !== 0) {
    fail(label, `empty submit sent ${postsAfterEmpty} POST(s); expected 0`);
  } else if (empty.focusedId !== 'contact-name') {
    fail(label, `focus after empty submit was ${JSON.stringify(empty.focusedId)}; expected contact-name`);
  } else if (empty.nameInvalid !== 'true' || !empty.errorVisible || !empty.errorText) {
    fail(label, `name field not wired for accessibility: ${JSON.stringify(empty)}`);
  } else if (!empty.summaryVisible) {
    fail(label, 'error summary did not become visible after an empty submit');
  } else if (empty.successShown > 0 || empty.errorBannerShown > 0) {
    fail(label, 'validation failure incorrectly showed a submit-result banner');
  } else if (postsAfterInvalidEmail !== 0) {
    fail(label, `invalid-email submit sent ${postsAfterInvalidEmail} POST(s); expected 0`);
  } else if (emailState.focusedId !== 'contact-email') {
    fail(label, `focus after invalid email was ${JSON.stringify(emailState.focusedId)}; expected contact-email`);
  } else if (emailState.emailInvalid !== 'true' || !emailState.errorVisible || !/valid email/i.test(emailState.errorText)) {
    fail(label, `email field error not accessible: ${JSON.stringify(emailState)}`);
  } else if (postAttempts !== 1) {
    fail(label, `valid submit sent ${postAttempts} POST(s); expected exactly 1`);
  } else if (!successVisible) {
    fail(label, 'valid submit after validation errors never showed the success banner');
  } else if (pageErrors.length > 0 || consoleErrors.length > 0) {
    fail(label, `page errors: [${pageErrors.join('; ')}] console errors: [${consoleErrors.join('; ')}]`);
  } else {
    ok(`${label} (0 POSTs while invalid, focus + aria wiring verified, 1 POST when valid, 0 errors)`);
  }
  await context.close();
}

async function testSingleSubmit(browser) {
  const label = 'single-submit sends exactly 1 POST, shows success, and fires the GA4 lifecycle with no PII';
  const context = await browser.newContext();
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  const { getPostAttempts } = await mockGtagAndFormspree(page);

  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });

  const formCount = await page.locator('#contact-form').count();
  if (formCount !== 1) {
    fail(label, `expected 1 #contact-form on /en/, found ${formCount}`);
    await context.close();
    return;
  }

  if (!(await fillIntakeForm(page))) {
    fail(label, '#contact-goal has no real (non-empty) option');
    await context.close();
    return;
  }

  await page.locator('#contact-form button[type="submit"]').click();

  let successVisible = false;
  try {
    await page.locator('#contact-form .intake-form__success.show').waitFor({ state: 'visible', timeout: 5000 });
    successVisible = true;
  } catch {
    successVisible = false;
  }
  // scrollIntoView({behavior:'smooth'}) animates; give it a moment before
  // checking where focus landed.
  await page.waitForTimeout(500);
  const focusedOnSuccess = await page.evaluate(
    () => document.activeElement === document.querySelector('#contact-form .intake-form__success')
  );

  // Read back what actually reached the GA4 dataLayer for this submission,
  // and confirm no PII (name/email/message) leaked into it.
  //
  // NOTE: this preview server runs on http://localhost, and product-analytics.js
  // (the canonical brief_* layer) deliberately suppresses ALL canonical events
  // on localhost/127.0.0.1/file: by design (privacy: never instrument a dev
  // environment) — see suppressionReason() in product-analytics.js and the
  // "S6 · Environment suppression" unit tests in tests/analytics-service-funnel.mjs,
  // which already prove brief_* fires correctly against a real (non-localhost)
  // host in isolation. This E2E test therefore asserts what a real browser
  // actually does on localhost: canonical suppressed (with the documented
  // reason), legacy (form_start/form_submit_success) NOT suppressed — legacy
  // has no such gating and must fire in every environment, including production.
  const result = await page.evaluate(() => ({
    dataLayerEvents: (window.dataLayer || [])
      .filter((entry) => entry && entry[0] === 'event' && entry.length >= 2)
      .map((entry) => ({ name: entry[1], params: entry[2] || {} })),
    debug: window.ttAnalytics && typeof window.ttAnalytics.debug === 'function' ? window.ttAnalytics.debug() : null,
  }));
  const eventNames = result.dataLayerEvents.map((e) => e.name);
  const legacySuccessSeen = eventNames.includes('form_submit_success');
  const canonicalCorrectlySuppressed =
    result.debug && result.debug.sent === 0 && result.debug.reasons && result.debug.reasons.local_host > 0;
  const serialized = JSON.stringify(result.dataLayerEvents);
  const noPii =
    !serialized.includes('Behavioral Test') &&
    !serialized.includes('test@example.com') &&
    !serialized.includes('Current workflow X');

  const postAttempts = getPostAttempts();
  if (postAttempts !== 1) {
    fail(label, `expected exactly 1 POST to formspree.io, observed ${postAttempts}`);
  } else if (!successVisible) {
    fail(label, '1 POST observed but .intake-form__success.show never became visible');
  } else if (!focusedOnSuccess) {
    fail(label, 'focus did not land on the success banner after it was revealed');
  } else if (!legacySuccessSeen) {
    fail(label, `legacy form_submit_success never reached the dataLayer. observed: ${JSON.stringify(eventNames)}`);
  } else if (!canonicalCorrectlySuppressed) {
    fail(label, `expected canonical brief_* events suppressed with reason local_host on this preview host; got debug()=${JSON.stringify(result.debug)}`);
  } else if (!noPii) {
    fail(label, `PII leaked into dataLayer params: ${serialized}`);
  } else if (pageErrors.length > 0 || consoleErrors.length > 0) {
    fail(label, `page errors: [${pageErrors.join('; ')}] console errors: [${consoleErrors.join('; ')}]`);
  } else {
    ok(`${label} (1 POST, success shown, legacy form_submit_success fired, canonical correctly suppressed on localhost, no PII, 0 errors)`);
  }
  await context.close();
}

async function testSecondSubmitKeepsPage(browser) {
  const label = 'second submit from the same page still carries the page path (page survives reset)';
  const context = await browser.newContext();
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  const { getPostAttempts, getPostBodies } = await mockGtagAndFormspree(page);

  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });

  const formCount = await page.locator('#contact-form').count();
  if (formCount !== 1) {
    fail(label, `expected 1 #contact-form on /en/, found ${formCount}`);
    await context.close();
    return;
  }

  if (!(await fillIntakeForm(page))) {
    fail(label, '#contact-goal has no real (non-empty) option');
    await context.close();
    return;
  }

  await page.locator('#contact-form button[type="submit"]').click();
  try {
    await page.locator('#contact-form .intake-form__success.show').waitFor({ state: 'visible', timeout: 5000 });
  } catch {
    fail(label, 'first submit: .intake-form__success.show never became visible');
    await context.close();
    return;
  }

  // Fill and submit a second brief from the same page without reloading.
  if (!(await fillIntakeForm(page))) {
    fail(label, 'second fill: #contact-goal has no real (non-empty) option');
    await context.close();
    return;
  }

  await page.locator('#contact-form button[type="submit"]').click();
  try {
    await page.locator('#contact-form .intake-form__success.show').waitFor({ state: 'visible', timeout: 5000 });
  } catch {
    fail(label, 'second submit: .intake-form__success.show never became visible');
    await context.close();
    return;
  }

  const pagePart = (body) => (/name="page"\s*\r?\n\r?\n([^\r\n]*)/.exec(body) || [])[1] || '';
  const bodies = getPostBodies();
  const postAttempts = getPostAttempts();
  if (postAttempts !== 2) {
    fail(label, `expected exactly 2 POSTs to formspree.io, observed ${postAttempts}`);
  } else if (pagePart(bodies[0]) !== '/en/') {
    fail(label, `first POST carried page=${JSON.stringify(pagePart(bodies[0]))}, expected "/en/"`);
  } else if (pagePart(bodies[1]) !== '/en/') {
    fail(label, `second POST carried page=${JSON.stringify(pagePart(bodies[1]))}, expected "/en/" (page lost across reset)`);
  } else if (pageErrors.length > 0 || consoleErrors.length > 0) {
    fail(label, `page errors: [${pageErrors.join('; ')}] console errors: [${consoleErrors.join('; ')}]`);
  } else {
    ok(`${label} (2 POSTs, both carry page="/en/", 0 errors)`);
  }
  await context.close();
}

async function testDoubleClickProtection(browser) {
  const label = 'double-click on submit sends exactly 1 POST (button disabled during the request)';
  const context = await browser.newContext();
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  let postAttempts = 0;
  await page.route('**/formspree.io/**', async (route) => {
    postAttempts++;
    // Delay the response so a second click during the pending request would
    // land while the first is still in flight, if the button weren't disabled.
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
  await page.route('**/googletagmanager.com/**', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
  });

  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });

  if (!(await fillIntakeForm(page))) {
    fail(label, '#contact-goal has no real (non-empty) option');
    await context.close();
    return;
  }

  const submitBtn = page.locator('#contact-form button[type="submit"]');
  // Fire two rapid clicks; the second should be a no-op once the button is disabled.
  await Promise.all([submitBtn.click({ force: true }), submitBtn.click({ force: true, timeout: 1000 }).catch(() => {})]);

  let successVisible = false;
  try {
    await page.locator('#contact-form .intake-form__success.show').waitFor({ state: 'visible', timeout: 5000 });
    successVisible = true;
  } catch {
    successVisible = false;
  }

  if (postAttempts !== 1) {
    fail(label, `expected exactly 1 POST after double-click, observed ${postAttempts}`);
  } else if (!successVisible) {
    fail(label, '1 POST observed but success banner never became visible');
  } else if (pageErrors.length > 0 || consoleErrors.length > 0) {
    fail(label, `page errors: [${pageErrors.join('; ')}] console errors: [${consoleErrors.join('; ')}]`);
  } else {
    ok(`${label} (1 POST, success shown, 0 errors)`);
  }
  await context.close();
}

async function testErrorPath(browser) {
  const label = 'failed submission (500) shows the error banner and fires form_submit_error, never success';
  const context = await browser.newContext();
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    // Chromium logs the mocked 500 network response itself as a console
    // error — that's the browser's own network log, not a JS error our code
    // threw, and it's expected on this intentionally-failing test. Any other
    // console error still fails the test.
    if (msg.type() === 'error' && !/status of 500/.test(msg.text())) consoleErrors.push(msg.text());
  });

  const { getPostAttempts } = await mockGtagAndFormspree(page, { formspreeStatus: 500 });

  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });

  if (!(await fillIntakeForm(page))) {
    fail(label, '#contact-goal has no real (non-empty) option');
    await context.close();
    return;
  }

  await page.locator('#contact-form button[type="submit"]').click();

  let errorVisible = false;
  try {
    await page.locator('#contact-form .intake-form__error.show').waitFor({ state: 'visible', timeout: 5000 });
    errorVisible = true;
  } catch {
    errorVisible = false;
  }
  const successVisible = await page.locator('#contact-form .intake-form__success.show').count();

  await page.waitForTimeout(500);
  const focusedOnError = await page.evaluate(
    () => document.activeElement === document.querySelector('#contact-form .intake-form__error')
  );
  // A failed submission must not silently discard what the user typed.
  const nameKept = await page.locator('#contact-name').inputValue();

  // See the localhost-suppression note in testSingleSubmit: brief_error is
  // canonical and is suppressed on this localhost preview by design, so only
  // the legacy form_submit_error (which has no such gating) is asserted here.
  const result = await page.evaluate(() => ({
    dataLayerEvents: (window.dataLayer || [])
      .filter((entry) => entry && entry[0] === 'event' && entry.length >= 2)
      .map((entry) => entry[1]),
    debug: window.ttAnalytics && typeof window.ttAnalytics.debug === 'function' ? window.ttAnalytics.debug() : null,
  }));
  const legacyErrorSeen = result.dataLayerEvents.includes('form_submit_error');
  const canonicalCorrectlySuppressed =
    result.debug && result.debug.sent === 0 && result.debug.reasons && result.debug.reasons.local_host > 0;

  const postAttempts = getPostAttempts();
  if (postAttempts !== 1) {
    fail(label, `expected exactly 1 POST attempt, observed ${postAttempts}`);
  } else if (!errorVisible) {
    fail(label, 'error banner never became visible on a 500 response');
  } else if (successVisible > 0) {
    fail(label, 'success banner incorrectly shown on a failed submission');
  } else if (!focusedOnError) {
    fail(label, 'focus did not land on the error banner after it was revealed');
  } else if (nameKept !== 'Behavioral Test') {
    fail(label, `form values were not preserved after a failed submission (name=${JSON.stringify(nameKept)})`);
  } else if (!legacyErrorSeen) {
    fail(label, `legacy form_submit_error never reached the dataLayer. observed: ${JSON.stringify(result.dataLayerEvents)}`);
  } else if (!canonicalCorrectlySuppressed) {
    fail(label, `expected canonical brief_error suppressed with reason local_host on this preview host; got debug()=${JSON.stringify(result.debug)}`);
  } else if (pageErrors.length > 0 || consoleErrors.length > 0) {
    fail(label, `page errors: [${pageErrors.join('; ')}] console errors: [${consoleErrors.join('; ')}]`);
  } else {
    ok(`${label} (error shown, form_submit_error fired, canonical correctly suppressed on localhost, no success, 0 errors)`);
  }
  await context.close();
}

async function testMobileSuccessVisibility(browser) {
  // Reproduces a real defect found via live production inspection at 375x812:
  // the success banner sits right after the submit button in the DOM, and on
  // a short/mobile viewport that position can render below the visible
  // viewport with no scroll or focus change — so the confirmation exists but
  // a real phone user can submit and see nothing change on screen. Every
  // other behavioral test here runs at Playwright's default (much taller)
  // desktop viewport, which is why this went unnoticed until live inspection.
  const label = 'on a mobile viewport, the success banner is scrolled into view (not left below the fold)';
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await mockGtagAndFormspree(page);
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });

  if (!(await fillIntakeForm(page))) {
    fail(label, '#contact-goal has no real (non-empty) option');
    await context.close();
    return;
  }

  // Scroll so the submit button sits at the bottom edge of the viewport —
  // the natural resting scroll position right before a real user taps it.
  await page.locator('#contact-form button[type="submit"]').scrollIntoViewIfNeeded();
  await page.locator('#contact-form button[type="submit"]').click();

  try {
    await page.locator('#contact-form .intake-form__success.show').waitFor({ state: 'visible', timeout: 5000 });
  } catch {
    fail(label, 'success banner never became visible');
    await context.close();
    return;
  }
  // `scrollIntoView({behavior:'smooth'})` animates over time — Playwright's
  // "visible" wait only checks CSS visibility, not scroll position, so give
  // the smooth-scroll animation a moment to actually finish before checking.
  await page.waitForTimeout(600);

  const check = await page.evaluate(() => {
    const btn = document.querySelector('#contact-form button[type="submit"]');
    const el = document.querySelector('#contact-form .intake-form__success');
    const r = el.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    return {
      // 2px tolerance for sub-pixel layout rounding, not a real visibility gap.
      inViewport: r.top >= -2 && r.bottom <= window.innerHeight + 2,
      focused: document.activeElement === el,
      // Banner must not visually overlap the submit button it follows.
      overlapsButton: r.top < btnRect.bottom && r.bottom > btnRect.top,
    };
  });

  if (!check.inViewport) {
    fail(label, 'success banner is visible in the DOM but its box is outside the mobile viewport after submit');
  } else if (check.overlapsButton) {
    fail(label, 'success banner overlaps the submit button');
  } else if (!check.focused) {
    fail(label, 'focus did not land on the success banner on mobile');
  } else if (pageErrors.length > 0 || consoleErrors.length > 0) {
    fail(label, `page errors: [${pageErrors.join('; ')}] console errors: [${consoleErrors.join('; ')}]`);
  } else {
    ok(`${label} (banner scrolled into the 375x812 viewport, 0 errors)`);
  }
  await context.close();
}

async function testFiltersOnPage(browser, path) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });

  // Heading outline (Plan 030): 1 H1 → thematic H2s → project H3s, in order.
  const outline = await page.evaluate(() => {
    const main = document.querySelector('main');
    return Array.from((main || document).querySelectorAll('h1, h2, h3')).map((h) => h.tagName);
  });
  const h1Count = outline.filter((tag) => tag === 'H1').length;
  const h2Count = outline.filter((tag) => tag === 'H2').length;
  let seenH2 = false;
  const h3BeforeH2 = outline.some((tag) => {
    if (tag === 'H2') {
      seenH2 = true;
      return false;
    }
    return tag === 'H3' && !seenH2;
  });
  if (h1Count !== 1 || h2Count < 2 || h3BeforeH2) {
    fail(`outline ${path}`, `h1=${h1Count} h2=${h2Count} h3BeforeH2=${h3BeforeH2} (${outline.join(',')})`);
  } else {
    ok(`outline ${path}: 1 H1, ${h2Count} H2, ${outline.filter((tag) => tag === 'H3').length} H3 in order`);
  }

  const filters = await page.locator('button[data-filter]').evaluateAll((els) =>
    els.map((el) => el.getAttribute('data-filter')).filter(Boolean)
  );
  if (filters.length === 0) {
    fail(`filters ${path}: no filter buttons found`, 'expected .filter-bar with button[data-filter]');
    await context.close();
    return 0;
  }

  let checked = 0;
  for (const filter of filters) {
    await page.locator(`button[data-filter="${filter}"]`).click();
    await page.waitForTimeout(100);

    const visible = await page.locator('.project-card:not([hidden])').count();
    const expected = await page.evaluate((f) => {
      const cards = Array.from(document.querySelectorAll('.project-card'));
      return cards.filter((card) => {
        const cats = (card.dataset.categories ?? '').split(' ').filter(Boolean);
        return f === 'all' || cats.includes(f);
      }).length;
    }, filter);

    const pressed = await page.locator('button[data-filter]').evaluateAll((els) =>
      els.map((el) => ({ filter: el.getAttribute('data-filter'), pressed: el.getAttribute('aria-pressed') }))
    );
    const activeOnes = pressed.filter((p) => p.pressed === 'true');
    const exclusive = activeOnes.length === 1 && activeOnes[0].filter === filter;

    const groupState = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.work-group')).map((group) => ({
        group: group.dataset.group,
        hidden: group.hidden,
        visibleCards: group.querySelectorAll('.project-card:not([hidden])').length,
      }))
    );
    const badGroup = groupState.find((group) => group.hidden !== (group.visibleCards === 0));

    if (visible !== expected) {
      fail(`filters ${path} [${filter}]`, `visible ${visible} != expected ${expected} from data-categories`);
    } else if (!exclusive) {
      fail(`filters ${path} [${filter}]`, `aria-pressed not exclusive: ${JSON.stringify(pressed)}`);
    } else if (badGroup) {
      fail(`filters ${path} [${filter}]`, `group visibility mismatch: ${JSON.stringify(badGroup)} in ${JSON.stringify(groupState)}`);
    } else {
      ok(`filters ${path} [${filter}]: ${visible}/${expected} visible, groups consistent, aria-pressed exclusive`);
      checked++;
    }
  }

  if (pageErrors.length > 0 || consoleErrors.length > 0) {
    fail(`filters ${path}: console/page errors`, `page: [${pageErrors.join('; ')}] console: [${consoleErrors.join('; ')}]`);
  } else {
    ok(`filters ${path}: zero console/page errors`);
  }
  await context.close();
  return checked;
}

async function testRemoteFitReportResponsive(browser) {
  const routes = [
    ['/en/remote-fit-report/', 'EN', 'Give every application a reason.'],
    ['/es/remote-fit-report/', 'ES', 'Que cada postulación tenga una razón.'],
  ];
  for (const [route, lang, expectedHeading] of routes) {
    for (const width of [375, 1280]) {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      const pageErrors = [];
      const consoleIssues = [];
      page.on('pageerror', (error) => pageErrors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') {
          consoleIssues.push(`${message.type()}: ${message.text()}`);
        }
      });
      await page.route('**/googletagmanager.com/**', async (request) => {
        await request.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
      });
      try {
        await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
        const state = await page.evaluate(() => {
          const steps = document.querySelector('.rfr-steps');
          const intake = document.querySelector('#contact a[href^="https://tally.so"]');
          return {
            overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
            robots: document.querySelector('meta[name="robots"]')?.content,
            canonical: document.querySelector('link[rel="canonical"]')?.href,
            heading: document.querySelector('h1')?.textContent?.trim(),
            stepCount: steps?.querySelectorAll(':scope > li').length ?? 0,
            stepListStyle: steps ? getComputedStyle(steps).listStyleType : null,
            intakeHref: intake?.getAttribute('href'),
            languageHref: document.querySelector('.navbar__lang-switch')?.getAttribute('href'),
            supportHref: document.querySelector('footer a[href="mailto:info@tooltician.com"]')?.getAttribute('href'),
          };
        });
        const summary = page.locator('.rfr-faq details summary').first();
        const faqCount = await page.locator('.rfr-faq details').count();
        if (faqCount > 0) await summary.click();
        const faqOpens = faqCount > 0 && await page.locator('.rfr-faq details').first().evaluate((item) => item.open);
        const otherLang = lang === 'EN' ? '/es/remote-fit-report/' : '/en/remote-fit-report/';
        if (state.overflow) fail(`Remote Fit Report ${lang} ${width}: horizontal overflow`);
        else if (state.robots !== 'noindex,nofollow,noarchive') fail(`Remote Fit Report ${lang} ${width}: prototype robots missing`);
        else if (state.canonical !== `https://tooltician.com${route}`) fail(`Remote Fit Report ${lang} ${width}: canonical mismatch`);
        else if (!state.heading?.includes(expectedHeading)) fail(`Remote Fit Report ${lang} ${width}: page heading missing`);
        else if (state.stepCount !== 3 || state.stepListStyle !== 'none') fail(`Remote Fit Report ${lang} ${width}: process list markers are visible`);
        else if (state.intakeHref !== 'https://tally.so/r/5X1y9v') fail(`Remote Fit Report ${lang} ${width}: coverage CTA mismatch`);
        else if (state.languageHref !== otherLang) fail(`Remote Fit Report ${lang} ${width}: language switch mismatch`);
        else if (state.supportHref !== 'mailto:info@tooltician.com') fail(`Remote Fit Report ${lang} ${width}: support contact mismatch`);
        else if (!faqOpens) fail(`Remote Fit Report ${lang} ${width}: FAQ disclosure did not open`);
        else if (pageErrors.length) fail(`Remote Fit Report ${lang} ${width}: browser errors`, pageErrors.join('; '));
        else if (consoleIssues.length) fail(`Remote Fit Report ${lang} ${width}: console warnings/errors`, consoleIssues.join('; '));
        else ok(`Remote Fit Report ${lang} ${width}: no overflow, noindex, locale switch, Tally CTA, support, FAQ and console warnings`);
      } finally {
        await context.close();
      }
    }
  }
}

async function testContrapesoFrontpage(browser) {
  const explainerPath = '/venezuela-lab/explicadores/sentencias-155-156-2017/';
  for (const width of [390, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    try {
      await page.goto(`${BASE}/venezuela-lab/`, { waitUntil: 'networkidle' });
      const cards = page.locator('#article-list .story-card');
      const totalCards = await cards.count();
      const demoCards = await page.locator('#article-list .story-card .demo-tag').count();
      if (demoCards !== 0) fail(`Contrapeso ${width}: no demo cards allowed`);
      if (totalCards < 11) fail(`Contrapeso ${width}: se perdieron tarjetas previamente existentes`);
      // Provenance must remain visible after JS filters the editorial prototype.
      const provenance = page.locator('#result-count');
      const initialCount = (await provenance.textContent())?.trim();
      if (initialCount !== `${totalCards} contenidos con fuentes`) {
        fail(`Contrapeso ${width}: initial count must reflect sourced content`, initialCount);
      }
      // Accent-insensitive search must keep ñ distinct from n, including decomposed forms.
      const searchBox = page.locator('#article-search');
      for (const [query, expected] of [
        ['garantias', 1], ['observacion', 1], ['OPINION', 1],
        // Búsqueda por términos independientes del orden, tildes y puntuación.
        ['actas 28j', 1], ['28j actas', 1], ['ACTAS, 28J', 1],
        ['ñ', 0], ['n\u0303', 0], ['N\u0303', 0],
      ]) {
        await searchBox.fill(query);
        const found = await page.locator('#article-list .story-card:visible').count();
        if (found !== expected) {
          fail(`Contrapeso ${width}: búsqueda ${JSON.stringify(query)}: ${found} de ${expected}`);
        }
      }
      await searchBox.fill('');
      await page.locator('[data-filter="Opinión"]').click();
      const opinionCount = (await provenance.textContent())?.trim();
      if (opinionCount !== '1 contenido con fuentes') {
        fail(`Contrapeso ${width}: opinion institutional article counts as sourced publication`, opinionCount);
      }
      await page.locator('[data-filter="Todas"]').click();
      await page.locator('#article-search').fill('___sin_resultados___');
      const emptyCount = (await provenance.textContent())?.trim();
      if (emptyCount !== '0 contenidos con fuentes') {
        fail(`Contrapeso ${width}: empty search provenance must be accurate`, emptyCount);
      }
      await page.locator('#article-search').fill('');
      const filter = page.locator('[data-filter="Explicadores"]');
      await filter.click();
      const visible = page.locator('#article-list .story-card:visible');
      if (await visible.count() !== 2) {
        fail(`Contrapeso ${width}: Explicadores must show exactly two real cards`);
      } else {
        const link = visible.first().locator(`a[href="${explainerPath}"]`);
        if (await link.count() !== 1) {
          fail(`Contrapeso ${width}: real card must link to the explainer, not a demo modal`);
        } else {
          await link.click();
          await page.waitForURL(`**${explainerPath}`);
          const title = await page.locator('h1').first().textContent();
          const robots = await page.locator('meta[name="robots"]').getAttribute('content');
          if (!title?.includes('Sentencias 155 y 156')) fail(`Contrapeso ${width}: wrong explainer page`);
          if (robots !== 'noindex,nofollow,noarchive') fail(`Contrapeso ${width}: prototype noindex missing`);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
          if (overflow) fail(`Contrapeso ${width}: explainer has horizontal overflow`);
          else ok(`Contrapeso ${width}: filter, real link, noindex and responsive width`);
          const methodLink = page.locator('a[href="/venezuela-lab/metodo/"]').first();
          if (await methodLink.count() !== 1) {
            fail(`Contrapeso ${width}: explainer must link to public method`);
          } else {
            await methodLink.click();
            await page.waitForURL('**/venezuela-lab/metodo/');
            const methodTitle = await page.locator('h1').first().textContent();
            const methodRobots = await page.locator('meta[name="robots"]').getAttribute('content');
            const methodOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
            if (!methodTitle?.includes('Hechos con pruebas.')) fail(`Contrapeso ${width}: wrong method page`);
            else if (methodRobots !== 'noindex,nofollow,noarchive') fail(`Contrapeso ${width}: method noindex missing`);
            else if (methodOverflow) fail(`Contrapeso ${width}: method horizontal overflow`);
            else ok(`Contrapeso ${width}: explainer → method navigation, noindex and responsive width`);
          }
        }
      }
      await page.goto(`${BASE}/venezuela-lab/`, { waitUntil: 'networkidle' });
      await page.locator('[data-filter="Explicadores"]').click();
      const secondLink = page.locator('#article-list .story-card:visible a[href="/venezuela-lab/explicadores/actas-28j-2024/"]');
      if (await secondLink.count() !== 1) {
        fail(`Contrapeso ${width}: second verified explainer link missing from filter`);
      } else {
        await secondLink.click();
        await page.waitForURL('**/venezuela-lab/explicadores/actas-28j-2024/');
        const secondTitle = await page.locator('h1').first().textContent();
        const secondRobots = await page.locator('meta[name="robots"]').getAttribute('content');
        const secondOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
        if (!secondTitle?.includes('28J:') || !secondTitle.includes('ni todos los votos posibles de las mesas sin actas')) fail(`Contrapeso ${width}: wrong 28J explainer headline`);
        else if (secondRobots !== 'noindex,nofollow,noarchive') fail(`Contrapeso ${width}: 28J noindex missing`);
        else if (secondOverflow) fail(`Contrapeso ${width}: 28J page has horizontal overflow`);
        else ok(`Contrapeso ${width}: second explainer, filter, noindex and responsive width`);
      }
      await page.goto(`${BASE}/venezuela-lab/`, { waitUntil: 'networkidle' });
      await page.locator('[data-filter="Actualidad"]').click();
      const newsCards = page.locator('#article-list .story-card:visible');
      const expectedNews = await page.locator('#article-list .story-card[data-category="Actualidad"]').count();
      if (expectedNews < 6 || await newsCards.count() !== expectedNews) {
        fail(`Contrapeso ${width}: Actualidad debe mostrar todas las noticias del inventario`);
      } else {
        const newsLink = newsCards.locator('a[href="/venezuela-lab/actualidad/regreso-machado-2026/"]');
        if (await newsLink.count() !== 1) {
          fail(`Contrapeso ${width}: sourced news must link to article, not demo modal`);
        } else {
          await newsLink.click();
          await page.waitForURL('**/venezuela-lab/actualidad/regreso-machado-2026/');
          const newsTitle = await page.locator('h1').first().textContent();
          const newsRobots = await page.locator('meta[name="robots"]').getAttribute('content');
          const newsOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
          if (!newsTitle?.includes('María Corina Machado regresó')) fail(`Contrapeso ${width}: wrong news article`);
          else if (newsRobots !== 'noindex,nofollow,noarchive') fail(`Contrapeso ${width}: news noindex missing`);
          else if (newsOverflow) fail(`Contrapeso ${width}: news horizontal overflow`);
          else ok(`Contrapeso ${width}: news filter, link, noindex and responsive width`);
        }
      }
      await page.goto(`${BASE}/venezuela-lab/actualidad/petroleo-nabep-30oct-2026/`, { waitUntil: 'networkidle' });
      const oilTitle = await page.locator('h1').first().textContent();
      const oilRobots = await page.locator('meta[name="robots"]').getAttribute('content');
      const oilOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
      if (!oilTitle?.includes('La meta petrolera de NABEP')) fail(`Contrapeso ${width}: wrong oil report`);
      else if (oilRobots !== 'noindex,nofollow,noarchive') fail(`Contrapeso ${width}: oil report robots missing`);
      else if (oilOverflow) fail(`Contrapeso ${width}: oil report horizontal overflow`);
      else ok(`Contrapeso ${width}: oil report responsive, sourced and noindex`);
      await page.goto(`${BASE}/venezuela-lab/`, { waitUntil: 'networkidle' });
      await page.locator('[data-filter="Actualidad"]').click();
      const calendarLink = page.locator('#article-list .story-card:visible a[href="/venezuela-lab/actualidad/calendario-electoral-29oct-2026/"]');
      if (await calendarLink.count() !== 1) {
        fail(`Contrapeso ${width}: October 29 electoral news link missing`);
      } else {
        await calendarLink.click();
        await page.waitForURL('**/venezuela-lab/actualidad/calendario-electoral-29oct-2026/');
        const calendarTitle = await page.locator('h1').first().textContent();
        const calendarRobots = await page.locator('meta[name="robots"]').getAttribute('content');
        const calendarOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
        if (!calendarTitle?.includes('Machado apunta a presidenciales en 2027')) fail(`Contrapeso ${width}: wrong electoral news`);
        else if (calendarRobots !== 'noindex,nofollow,noarchive') fail(`Contrapeso ${width}: electoral news robots missing`);
        else if (calendarOverflow) fail(`Contrapeso ${width}: electoral news horizontal overflow`);
        else ok(`Contrapeso ${width}: electoral news, noindex and responsive width`);
      }
      await page.goto(`${BASE}/venezuela-lab/`, { waitUntil: 'networkidle' });
      await page.locator('[data-filter="Actualidad"]').click();
      const assetsLink = page.locator('#article-list .story-card:visible a[href="/venezuela-lab/actualidad/activos-estatales-29oct-2026/"]');
      if (await assetsLink.count() !== 1) {
        fail(`Contrapeso ${width}: new October 29 news link missing`);
      } else {
        await assetsLink.click();
        await page.waitForURL('**/venezuela-lab/actualidad/activos-estatales-29oct-2026/');
        const assetsTitle = await page.locator('h1').first().textContent();
        const assetsRobots = await page.locator('meta[name="robots"]').getAttribute('content');
        const assetsOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
        if (!assetsTitle?.includes('Rodríguez plantea devolver activos')) fail(`Contrapeso ${width}: wrong October 29 news`);
        else if (assetsRobots !== 'noindex,nofollow,noarchive') fail(`Contrapeso ${width}: October 29 news robots missing`);
        else if (assetsOverflow) fail(`Contrapeso ${width}: October 29 news horizontal overflow`);
        else ok(`Contrapeso ${width}: October 29 news, noindex and responsive width`);
      }
      await page.goto(`${BASE}/venezuela-lab/`, { waitUntil: 'networkidle' });
      await page.locator('[data-filter="Actualidad"]').click();
      const marchLink = page.locator('#article-list .story-card:visible a[href="/venezuela-lab/actualidad/marcha-miraflores-28oct-2026/"]');
      if (await marchLink.count() !== 1) {
        fail(`Contrapeso ${width}: new October 28 news link missing`);
      } else {
        await marchLink.click();
        await page.waitForURL('**/venezuela-lab/actualidad/marcha-miraflores-28oct-2026/');
        const marchTitle = await page.locator('h1').first().textContent();
        const marchRobots = await page.locator('meta[name="robots"]').getAttribute('content');
        const marchOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
        if (!marchTitle?.includes('Una marcha por elecciones')) fail(`Contrapeso ${width}: wrong October 28 news`);
        else if (marchRobots !== 'noindex,nofollow,noarchive') fail(`Contrapeso ${width}: October 28 news robots missing`);
        else if (marchOverflow) fail(`Contrapeso ${width}: October 28 news horizontal overflow`);
        else ok(`Contrapeso ${width}: second news link, noindex and responsive width`);
      }
      await page.goto(`${BASE}/venezuela-lab/`, { waitUntil: 'networkidle' });
      await page.locator('[data-filter="Expedientes"]').click();
      const caseCards = page.locator('#article-list .story-card:visible');
      if (await caseCards.count() !== 1) {
        fail(`Contrapeso ${width}: Expedientes must show one sourced casefile`);
      } else {
        const caseLink = caseCards.locator('a[href="/venezuela-lab/museo/#expediente-barbados"]');
        if (await caseLink.count() !== 1) {
          fail(`Contrapeso ${width}: documentary card must link to the Barbados casefile`);
        } else {
          await caseLink.click();
          await page.waitForURL('**/venezuela-lab/museo/#expediente-barbados');
          const heading = await page.locator('#expediente-barbados h2').textContent();
          const robots = await page.locator('meta[name="robots"]').getAttribute('content');
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
          if (!heading?.includes('Firmar no es')) fail(`Contrapeso ${width}: wrong casefile destination`);
          else if (robots !== 'noindex,nofollow,noarchive') fail(`Contrapeso ${width}: museum noindex missing`);
          else if (overflow) fail(`Contrapeso ${width}: museum horizontal overflow`);
          else ok(`Contrapeso ${width}: casefile filter, anchor, noindex and responsive width`);
        }
      }
      await page.goto(`${BASE}/venezuela-lab/`, { waitUntil: 'networkidle' });
      await page.locator('[data-filter="Archivo"]').click();
      const archiveCards = page.locator('#article-list .story-card:visible');
      if (await archiveCards.count() !== 1) {
        fail(`Contrapeso ${width}: Archivo must show one real memorial entry`);
      } else {
        const archiveLink = archiveCards.locator('a[href="/venezuela-lab/museo/victimas/"]');
        if (await archiveLink.count() !== 1) {
          fail(`Contrapeso ${width}: Archivo card must link to the memorial, not a demo modal`);
        } else {
          await archiveLink.click();
          await page.waitForURL('**/venezuela-lab/museo/victimas/');
          const title = await page.locator('h1').first().textContent();
          const robots = await page.locator('meta[name="robots"]').getAttribute('content');
          const disclaimer = await page.locator('.prototype').textContent();
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
          if (!title?.includes('Los muertos')) fail(`Contrapeso ${width}: wrong memorial destination`);
          else if (!disclaimer?.includes('NO EXHAUSTIVO')) fail(`Contrapeso ${width}: memorial scope disclaimer missing`);
          else if (robots !== 'noindex,nofollow,noarchive') fail(`Contrapeso ${width}: memorial noindex missing`);
          else if (overflow) fail(`Contrapeso ${width}: memorial horizontal overflow`);
          else ok(`Contrapeso ${width}: Archivo filter, memorial link, scope, noindex and responsive width`);
        }
      }
      if (pageErrors.length) fail(`Contrapeso ${width}: JS errors`, pageErrors.join('; '));
    } finally {
      await context.close();
    }
  }
}

// Validate the changed benchmark through its real rendered layout in both
// languages. Block nonlocal traffic; this check is read-only.
async function testPythonBenchmarkChartResponsive(browser) {
  for (const [path, label, value] of [
    ['/blog/python-313-vs-314-vs-315/', 'Hilos con espera de I/O', '+1,4%'],
    ['/en/blog/python-313-vs-314-vs-315/', 'I/O-bound threads', '+1.4%'],
  ]) {
    for (const width of [390, 1440]) {
      const name = `Python chart ${path} ${width}px`;
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      try {
        const page = await context.newPage();
        await page.route('**/*', route => route.request().url().startsWith(`${BASE}/`)
          ? route.continue() : route.abort());
        const response = await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
        assert.ok(response?.ok(), `${name}: page did not load`);
        const chart = page.locator('.blog-chart');
        const rows = chart.locator('.blog-chart__item');
        assert.equal(await rows.count(), 11, `${name}: expected 11 rendered bars`);
        const io = rows.filter({ has: page.getByText(label, { exact: true }) });
        assert.equal(await io.count(), 1, `${name}: I/O workload missing or duplicated`);
        assert.equal((await io.locator('.blog-chart__value').innerText()).trim(), value, `${name}: incorrect I/O value`);
        const layout = await chart.evaluate(element => {
          const rect = element.getBoundingClientRect();
          const doc = document.documentElement;
          return {
            visible: rect.width > 0 && rect.height > 0,
            fits: element.scrollWidth <= element.clientWidth + 2 &&
              [...element.querySelectorAll('.blog-chart__item')].every(row => row.scrollWidth <= row.clientWidth + 2),
            viewport: doc.scrollWidth <= doc.clientWidth + 2,
          };
        });
        assert.deepEqual(layout, { visible: true, fits: true, viewport: true }, `${name}: chart layout`);
        ok(`${name}: 11 bars, I/O value, no horizontal overflow`);
      } finally {
        await context.close();
      }
    }
  }
}

let preview = null;
let browser = null;
try {
  preview = await startPreview();
  console.log(`preview up at ${BASE}`);
  browser = await chromium.launch({ headless: true });
  await testValidationErrors(browser);
  await testSingleSubmit(browser);
  await testSecondSubmitKeepsPage(browser);
  await testDoubleClickProtection(browser);
  await testErrorPath(browser);
  await testMobileSuccessVisibility(browser);
  const pages = ['/en/work/', '/es/trabajo/'];
  let totalFilterChecks = 0;
  for (const path of pages) {
    totalFilterChecks += await testFiltersOnPage(browser, path);
  }
  await testRemoteFitReportResponsive(browser);
  await testContrapesoFrontpage(browser);
  await testPythonBenchmarkChartResponsive(browser);
} catch (err) {
  fail('harness', err?.message || String(err));
} finally {
  if (browser) await browser.close().catch(() => {});
  if (preview) {
    // The launcher normally exits immediately after spawning Astro's detached
    // preview daemon; kill any surviving launcher group, then stop the daemon.
    const exited = () => preview.exitCode !== null || preview.signalCode !== null;
    try {
      if (process.platform !== 'win32' && preview.pid) process.kill(-preview.pid, 'SIGTERM');
      else preview.kill('SIGTERM');
    } catch {
      try { preview.kill('SIGTERM'); } catch { /* already dead */ }
    }
    if (!exited()) {
      await new Promise((resolve) => {
        const t = setTimeout(resolve, 3000);
        preview.on('exit', () => {
          clearTimeout(t);
          resolve();
        });
      });
    }
    // Escalate if the group survived.
    try {
      if (!exited()) {
        if (process.platform !== 'win32' && preview.pid) process.kill(-preview.pid, 'SIGKILL');
        else preview.kill('SIGKILL');
      }
    } catch { /* already dead */ }
    stopPreviewDaemon();
  }
}

if (failures.length > 0) {
  console.error(`\nFAIL: ${failures.length} failing check(s): ${failures.join('; ')}`);
  process.exit(1);
} else {
  console.log('PASS: single-submit + double-click protection + error-path + filters (2 pages, all live filters) — 0 failures');
  process.exit(0);
}
