// Edge agent-readiness negotiation for tooltician.com (Workers Routes bridge).
//
// This is a temporary bridge for zones whose API token lacks Transform Rules
// permissions. It is intentionally a thin pass-through:
// - exact-host guard; every other host or non-GET/HEAD request passes through
// - Routes cannot be the target of same-zone fetch(), so fetch(request,
//   { redirect: "manual" }) reaches the GitHub Pages origin without a loop
// - Accept: text/markdown on trailing-slash page paths fetches the sibling
//   index.md, only when it returns 200; otherwise falls back to HTML
// - adds Vary: Accept to HTML/Markdown page responses, Link on /
// - serves ARD media type + CORS on /.well-known/ai-catalog.json
// - ctx.passThroughOnException() plus route request_limit_fail_open=true keep
//   the site on the origin path if the Worker errors or hits quota
const SITE_HOST = "tooltician.com";
const CATALOG_PATH = "/.well-known/ai-catalog.json";
const LINK_HEADER =
  '</.well-known/ai-catalog.json>; rel="ai-catalog", </llms.txt>; rel="describedby"';

export function acceptsMarkdown(acceptHeader) {
  if (!acceptHeader) return false;
  for (const part of acceptHeader.split(",")) {
    const [mediaType, ...params] = part.split(";").map((value) => value.trim().toLowerCase());
    if (mediaType !== "text/markdown") continue;
    const qParam = params.find((param) => param.startsWith("q="));
    if (!qParam) return true;
    const q = Number.parseFloat(qParam.slice(2));
    if (!Number.isFinite(q) || q > 0) return true;
  }
  return false;
}

export function withVaryAccept(headers) {
  const existing = headers.get("vary");
  if (!existing) {
    headers.set("vary", "Accept, Accept-Encoding");
    return;
  }
  const tokens = existing.split(",").map((value) => value.trim()).filter(Boolean);
  const lower = new Set(tokens.map((value) => value.toLowerCase()));
  if (!lower.has("accept")) tokens.unshift("Accept");
  if (!lower.has("accept-encoding")) tokens.push("Accept-Encoding");
  headers.set("vary", tokens.join(", "));
}

function passThrough(request) {
  return fetch(request, { redirect: "manual" });
}

export default {
  async fetch(request, env, ctx) {
    if (ctx && typeof ctx.passThroughOnException === "function") {
      ctx.passThroughOnException();
    }

    const url = new URL(request.url);
    if (url.hostname !== SITE_HOST) return passThrough(request);

    const method = request.method.toUpperCase();
    const isRead = method === "GET" || method === "HEAD";
    const path = url.pathname;
    const isCatalog = path === CATALOG_PATH;
    const isPage = path === "/" || path.endsWith("/");
    if (!isRead || (!isCatalog && !isPage)) return passThrough(request);

    const wantsMarkdown = isPage && acceptsMarkdown(request.headers.get("accept"));
    let upstreamRequest = request;
    if (wantsMarkdown) {
      const mdUrl = new URL(url.href);
      mdUrl.pathname = `${path}index.md`;
      upstreamRequest = new Request(mdUrl.toString(), request);
    }

    let upstream;
    try {
      upstream = await fetch(upstreamRequest, { redirect: "manual" });
    } catch (error) {
      if (wantsMarkdown) return passThrough(request);
      throw error;
    }

    // Missing twins (or any non-200/redirect) fall back to the HTML response.
    if (wantsMarkdown && upstream.status !== 200) {
      try {
        await upstream.body?.cancel();
      } catch {
        // Ignore cancellation errors from already-consumed streams.
      }
      return passThrough(request);
    }
    // Preserve redirects, 304s, and error responses byte-for-byte.
    if (!wantsMarkdown && upstream.status !== 200) return upstream;

    const headers = new Headers(upstream.headers);
    if (wantsMarkdown) {
      headers.set("content-type", "text/markdown; charset=utf-8");
      withVaryAccept(headers);
    } else if (isCatalog) {
      headers.set("content-type", "application/ai-catalog+json; charset=utf-8");
      headers.set("access-control-allow-origin", "*");
    } else if (isPage) {
      withVaryAccept(headers);
      if (path === "/") headers.set("link", LINK_HEADER);
    }

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers,
    });
  },
};
