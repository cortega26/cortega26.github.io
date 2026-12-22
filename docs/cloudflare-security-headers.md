# Cloudflare Security Headers For `tooltician.com`

`tooltician.com` is hosted on GitHub Pages and proxied by Cloudflare.
Because GitHub Pages does not support custom response headers, the `SecurityHeaders.com`
grade must be improved by adding response headers in Cloudflare.

## Recommended Cloudflare setup

Use `Rules` -> `Transform Rules` -> `Modify Response Header`.

Create one rule for host `tooltician.com` and apply these `Set static` headers:

### `Strict-Transport-Security`

```txt
max-age=31536000; includeSubDomains; preload
```

### `Content-Security-Policy` (actual efectivo + Plan 006 GA4)

```txt
default-src 'self'; base-uri 'self'; form-action 'self' https://formspree.io; frame-ancestors 'none'; object-src 'none'; script-src 'self' 'wasm-unsafe-eval' 'sha256-TmHOajS6t5/QY5KaUTImfqGzR2lm8kRkwsvdwdyyJ2k=' 'sha256-Jg+1a9BpA31iySvZGcqQpUpwXgkkS/6nQZErUKX8Es=' 'sha256-AgdfQ26gNc5sf5Njp+l68xeI3QwSHUs5YBMqXmFAwUo=' 'sha256-R+ThK1ExJbsszqXj3FZbVZ15e9+xFQeukNF1TYuHXp8=' 'sha256-7ZurAXpk+aB4ABfq2DZno19uRc/9jBni7ZphDt2EQXw=' https://www.googletagmanager.com https://www.google-analytics.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' blob: https://formspree.io https://extensions.duckdb.org https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com; manifest-src 'self'; media-src 'self'; worker-src 'self' blob:; upgrade-insecure-requests
```

> `sha256-7ZurAXpk+aB4ABfq2DZno19uRc/9jBni7ZphDt2EQXw=` = GA4 inline bootstrap (`window.dataLayer`/`gtag` stub, `ga4Id=G-2HK4GHK7GR`, `cookie_expires: 60*60*24*395`) — `BaseLayout.astro:108-114` (`define:vars={{ga4Id}}`). Generado con `openssl dgst -sha256 -binary | openssl base64` sobre el contenido exacto del `<script>` inline tras `astro build` (ver `plans/archive/006-plausible-to-ga4-migration.md:5`). Bootstrap anterior `sha256-BZJxfeK...` era sin `cookie_expires`; actualizado a `395d` (≈13 meses, 34128000s, API solo soporta segundos, sin precisión calendárica). Sin este hash el stub sería bloqueado (no hay `unsafe-inline` en `script-src`).

### `X-Frame-Options`

```txt
DENY
```

> **Not currently set** (live-verified 2026-09-23, re-verified 2026-09-28:
> no `x-frame-options` header served). Clickjacking is covered by
> `frame-ancestors 'none'` in the CSP above. Keep `DENY` as the target
> value if the header is ever added via the Cloudflare dashboard.

### `X-Content-Type-Options`

```txt
nosniff
```

### `Referrer-Policy`

```txt
strict-origin-when-cross-origin
```

### `Permissions-Policy`

```txt
accelerometer=(), autoplay=(), camera=(), display-capture=(), fullscreen=(self), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), publickey-credentials-get=(), sync-xhr=(), usb=(), xr-spatial-tracking=()
```

### `Cross-Origin-Opener-Policy`

```txt
same-origin
```

> **Not currently set** (live-verified 2026-09-23, re-verified 2026-09-28:
> no `cross-origin-opener-policy` header served). Setting it requires a
> base-rule change in the Cloudflare dashboard — see the deferred note in
> plan 043's maintenance notes.

### `Cross-Origin-Resource-Policy`

```txt
same-origin
```

> **Not currently set** (live-verified 2026-09-23, re-verified 2026-09-28:
> no `cross-origin-resource-policy` header served). Setting it requires a
> base-rule change in the Cloudflare dashboard — see the deferred note in
> plan 043's maintenance notes.

## Why this policy fits the current site

- The root language selector now uses self-hosted fonts.
- The site still uses Formspree for form submission.
- The site loads GA4 directly via `gtag.js`; `allow_google_signals` and `allow_ad_personalization_signals` are both false, matching the privacy notice and avoiding Ads beacons. The Tooltician site path rule allows the observed analytics collection hosts `analytics.google.com` and `www.google.com` alongside the existing Google Analytics origins. The `chile-hub` rule keeps its prior source allowlist. `stats.g.doubleclick.net` and Google Ads endpoints remain blocked. Cookie expiry is `60*60*24*395` = 34128000s ≈395d — see Plan 006. The inline bootstrap hash is pinned in the CSP below.
- Ahrefs Analytics was removed after its comparison period; its hosts are no longer required by the CSP.
- `chile-hub` (`https://tooltician.com/chile-hub/`) requirements preserved: `https://extensions.duckdb.org` (DuckDB-Wasm), `https://fonts.googleapis.com`/`https://fonts.gstatic.com`, `'wasm-unsafe-eval'` + 4 `sha256-` hashes, `blob:` in `connect-src`/`worker-src`. (ADR-020, 2026-09-21: the GoatCounter origins were removed from every rule — the counter shipped without a maintainer account and is gone from the code.)
- Plausible (`https://plausible.io`) removed after GA4 validation — see Plan 006 §10.
- The site does not need framing by other sites.

## Path-scoped CSP for analytics (remediation 2026-09-20)

### Production state (verified 2026-12-07)

The owner applied the base and path-scoped rules in Cloudflare, preserved their
order, and purged the `tooltician.com` cache. Live checks found one active CSP
header on `/`, `/en/`, `/es/`, `/chile-hub/` and `/polla/`; the site paths have
their required Google Analytics and Cloudflare Insights origins, `chile-hub`
has Insights without the added GA4 collection hosts, and `/polla/` has neither
analytics policy. `web-share` is absent from the Permissions-Policy. The
production verifier also passed all 39 registered URLs and the bilingual RFR
routes. `scripts/cloudflare-csp-rules.sh` verifies these route-specific effects.

**Why paths, not the host.** The rule above is host-wide: the same header is served on
`/`, `/en/`, `/es/`, `/chile-hub/`, `/polla/`, `/rutificador/` (verified with `curl -I`).
`pipelines/polla` forbids third-party telemetry (`AGENTS.md`, "Security & Privacy"), and today the
host-wide CSP is the only thing that stops Cloudflare's auto-injected Web Analytics beacon on `/polla/`.
Adding Cloudflare hosts to the base rule would silently enable it there. So the base rule stays
**unchanged** and two narrower rules are layered on top.

Cloudflare applies Modify Response Header rules in order, and the last rule that sets the same
header wins. Create these **after** the base rule (drag them below it):

| Rule | Expression | CSP |
|---|---|---|
| tooltician-site analytics | `(http.host eq "tooltician.com" and (http.request.uri.path eq "/" or starts_with(http.request.uri.path, "/en/") or starts_with(http.request.uri.path, "/es/")))` | base **+** the GA4 collection hosts listed below + `script-src https://static.cloudflareinsights.com`, `connect-src https://cloudflareinsights.com` |
| chile-hub analytics | `(http.host eq "tooltician.com" and starts_with(http.request.uri.path, "/chile-hub/"))` | base + Cloudflare Insights only (ADR-020, 2026-09-21: the GoatCounter endpoint was removed — no third-party counter origins remain in any rule) |

`/polla/`, `/rutificador/` and every other path keep the base CSP (Cloudflare beacon hosts only where the path rules allow them; no third-party counter origins anywhere since ADR-020).
`/404.html` also keeps the base CSP; its beacon stays blocked, which is harmless.

### `Content-Security-Policy` — tooltician-site rule (`/`, `/en/*`, `/es/*`)

```txt
default-src 'self'; base-uri 'self'; form-action 'self' https://formspree.io; frame-ancestors 'none'; object-src 'none'; script-src 'self' 'wasm-unsafe-eval' 'sha256-TmHOajS6t5/QY5KaUTImfqGzR2lm8kRkwsvdwdyyJ2k=' 'sha256-Jg+1a9BpA31iySvZGcqQpUpwXgkkS/6nQZErUKX8Es=' 'sha256-AgdfQ26gNc5sf5Njp+l68xeI3QwSHUs5YBMqXmFAwUo=' 'sha256-R+ThK1ExJbsszqXj3FZbVZ15e9+xFQeukNF1TYuHXp8=' 'sha256-7ZurAXpk+aB4ABfq2DZno19uRc/9jBni7ZphDt2EQXw=' https://www.googletagmanager.com https://www.google-analytics.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' blob: https://formspree.io https://extensions.duckdb.org https://www.google-analytics.com https://region1.google-analytics.com https://analytics.google.com https://www.google.com https://www.googletagmanager.com https://cloudflareinsights.com; manifest-src 'self'; media-src 'self'; worker-src 'self' blob:; upgrade-insecure-requests
```

### `Content-Security-Policy` — chile-hub rule (`/chile-hub/*`)

```txt
default-src 'self'; base-uri 'self'; form-action 'self' https://formspree.io; frame-ancestors 'none'; object-src 'none'; script-src 'self' 'wasm-unsafe-eval' 'sha256-TmHOajS6t5/QY5KaUTImfqGzR2lm8kRkwsvdwdyyJ2k=' 'sha256-Jg+1a9BpA31iySvZGcqQpUpwXgkkS/6nQZErUKX8Es=' 'sha256-AgdfQ26gNc5sf5Njp+l68xeI3QwSHUs5YBMqXmFAwUo=' 'sha256-R+ThK1ExJbsszqXj3FZbVZ15e9+xFQeukNF1TYuHXp8=' 'sha256-7ZurAXpk+aB4ABfq2DZno19uRc/9jBni7ZphDt2EQXw=' https://www.googletagmanager.com https://www.google-analytics.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' blob: https://formspree.io https://extensions.duckdb.org https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://cloudflareinsights.com; manifest-src 'self'; media-src 'self'; worker-src 'self' blob:; upgrade-insecure-requests
```

The Tooltician-site path rule retains the base policy and adds the observed Google Analytics collection hosts plus Cloudflare Insights. The `chile-hub` rule retains its prior allowlist and adds only Cloudflare Insights. The host-wide base policy does not gain these added hosts, so `/polla/` and other paths do not gain these collection endpoints or the Cloudflare beacon from the path rules. Existing Google tag sources in the base policy remain as listed above. (Before ADR-020 the chile-hub rule additionally allowed the GoatCounter endpoint; that exception is gone.)
The inline GA4 bootstrap hash is `sha256-7ZurAXpk+aB4ABfq2DZno19uRc/9jBni7ZphDt2EQXw=` after disabling Google Signals and ad-personalization signals in the inline configuration. Recompute it whenever that inline script changes; the environment guard (`public/assets/js/analytics-guard.js`) remains an external `'self'` script.

### Cloudflare Web Analytics (dashboard)

- Cloudflare **auto-injects** the beacon (no repo loads it), so there is no duplicate. Do not add a manual snippet.
- Web Analytics → the `tooltician.com` site → **Rules / Manage site**: exclude `/polla/*` so the beacon is not injected there at all
  (defense in depth on top of the unchanged CSP).
- After deploying the rules and purging the cache, confirm on `/en/`, `/es/`, `/chile-hub/` that the console shows no
  `cloudflareinsights` CSP violation and that `https://cloudflareinsights.com/cdn-cgi/rum` returns 204; confirm `/polla/` still does not load it.

### Verify the rules override (do not skip)

"Last rule wins" is what Cloudflare documents for `Set static`, but if the rules ever *stack*, the browser sends two
`Content-Security-Policy` headers and enforces their **intersection**: the new hosts stay blocked and it looks like the rule "did nothing".
Counting headers is not enough: a base-only policy prints 1 everywhere while the path rules stay inactive.
Assert the effect, not just the count:

```bash
# must print 1 (not 0, not 2) for every path
for p in / /en/ /es/ /chile-hub/ /polla/; do
  printf '%s -> ' "$p"; curl -sSI "https://tooltician.com$p" | grep -ci '^content-security-policy'
done
# must print >= 1 (Insights origins present) on the site paths…
for p in / /en/ /es/ /chile-hub/; do
  printf '%s -> ' "$p"; curl -sSI "https://tooltician.com$p" | grep -i '^content-security-policy' | grep -c 'static.cloudflareinsights.com'
done
# …and 0 on /polla/
curl -sSI https://tooltician.com/polla/     | grep -i '^content-security-policy' | grep -c 'cloudflareinsights\|goatcounter\|zgo\.at'  # must print 0
curl -sSI https://tooltician.com/chile-hub/ | grep -i '^content-security-policy' | grep -c 'goatcounter\|zgo\.at'   # must print 0 (ADR-020: counter origins removed from every rule)
```

If a path prints 2, the rules are stacking. Fallback: keep one rule per path group and narrow the **base** rule so it excludes the scoped paths:

```txt
(http.host eq "tooltician.com" and not (http.request.uri.path eq "/" or starts_with(http.request.uri.path, "/en/") or starts_with(http.request.uri.path, "/es/") or starts_with(http.request.uri.path, "/chile-hub/")))
```

Note: as of 2026-09-20 the live pages served **no** `beacon.min.js` tag to `curl`; the beacon is added by Cloudflare's edge and was last seen
blocked in a real browser console (`static.cloudflareinsights.com`). If after applying the rules the console still shows a violation, copy
the exact blocked URI/directive from the console: an inline injection would need a different fix than a host allowance.
Cloudflare may inject a request-specific inline `challenge-platform/scripts/precursor/main.js` bootstrap in an isolated automated-browser context. The strict production CSP blocks that dynamic inline script; do not add `unsafe-inline` or a per-request hash. The owner's normal Chrome session loaded the public Spanish RFR page with zero console errors or warnings. This is a Cloudflare challenge artifact from the isolated audit, not a script shipped by the site.

### Route-scope contract

The host-wide base rule does not include the added collection origins
`analytics.google.com` and `www.google.com`, or Cloudflare Insights. The
Tooltician-site paths `/`, `/en/*` and `/es/*` receive those additions;
`chile-hub` receives its previous allowlist plus Cloudflare Insights. `/polla/`
stays on the base rule and does not receive those additions; legacy Google tag
sources already in the base policy remain. The owner removed the GoatCounter
hosts from all rules under ADR-020 (2026-09-21).

## Agent readiness headers

The site publishes real agent-discovery assets (robots `Content-Signal` and
`Agentmap`, Agent Skills index and `SKILL.md` artifacts, an ARD AI Catalog,
WebMCP tools, and static Markdown twins). Serving `Accept: text/markdown` and
the agent discovery response headers (`Vary: Accept`, Markdown `Content-Type`,
homepage `Link`, and `application/ai-catalog+json`) is documented in
`agent-readiness.md`: the intended architecture is separate Cloudflare URL
Rewrite and Response Header Transform rules managed by
`scripts/cloudflare-agent-readiness.sh`, while the live zone currently uses the
temporary Workers Routes bridge (`cloudflare/agent-edge/worker.js`,
`scripts/cloudflare-agent-edge.sh`) because the available tokens lack
Transform Rules permission. The bridge is a narrow fail-open pass-through and
preserves the CSP/Permissions-Policy headers above. `webmcp.js` is an external
same-origin script covered by `script-src 'self'`, so no CSP hash changed.
Operator commands, rollback, and optional DNS-AID records are documented in
[`agent-readiness.md`](agent-readiness.md).

## Before re-testing on SecurityHeaders.com

1. Save the Cloudflare response header rule.
2. Purge Cloudflare cache for `tooltician.com`.
3. Confirm the live headers with:

```bash
curl -sSI https://tooltician.com
```

4. Re-test on `https://securityheaders.com/`.
