// Worker in front of the static copy of themotortradeaccountants.co.uk.
//
// 1. Tidies a few legacy URLs (www → root, /home → /, /contact → /contact-us/).
// 2. Serves the static files in ./public.
// 3. Passes the bits that need a live WordPress server (form submissions via
//    admin-ajax.php, the REST API, and any wp-content file not in the copy)
//    through to WP_ORIGIN, so the forms and newsletter keep working.
// 4. Marks the workers.dev preview address as noindex so it can't compete
//    with the live site in Google.
// 5. Ad clicks (?ag=<ad group id>) on a /lp/ page see the heading set for that
//    ad group in the CRM (ad-headings.js).
// 6. /api/lead takes the PPC landing page forms and sends them into the CRM
//    (lead-form.js), on their own channel.

import { withAdHeading } from "./ad-headings.js";
import { handleLead } from "./lead-form.js";

const REDIRECTS = {
  "/home": "/",
  "/home/": "/",
  "/contact": "/contact-us/",
  "/contact/": "/contact-us/",
};

// PPC landing pages (built from lp-templates/). Each ad group has its own keyword-led page, e.g.
// /lp/motor-trade-accountants/. The original /lp/uk/ and /lp/margin-scheme/ addresses (and their ?kw= variants)
// redirect to the new ones, keeping gclid, UTM and every other parameter.
const LP_MOVED = {
  "/lp/uk/": { "": "/lp/motor-trade-accountants/", "motor-trade": "/lp/motor-trade-accountants/", automotive: "/lp/automotive-accountants/", dealership: "/lp/dealership-accountants/", "used-car": "/lp/used-car-dealer-accountants/" },
  "/lp/uk/automotive/": { "": "/lp/automotive-accountants/" },
  "/lp/uk/dealership/": { "": "/lp/dealership-accountants/" },
  "/lp/uk/used-car/": { "": "/lp/used-car-dealer-accountants/" },
  "/lp/margin-scheme/": { "": "/lp/vat-margin-scheme-accountants/", "margin-scheme-accountants": "/lp/vat-margin-scheme-accountants/", "vat-margin-scheme": "/lp/vat-margin-scheme/", "second-hand": "/lp/second-hand-car-margin-scheme/", calculator: "/lp/vat-margin-scheme-calculator/" },
  "/lp/margin-scheme/vat-margin-scheme/": { "": "/lp/vat-margin-scheme/" },
  "/lp/margin-scheme/second-hand/": { "": "/lp/second-hand-car-margin-scheme/" },
  "/lp/margin-scheme/calculator/": { "": "/lp/vat-margin-scheme-calculator/" },
};
const LP_VARIANTS = {
  "/lp/norwich/": { automotive: "automotive/" },
};

const PROXY_PREFIXES = ["/wp-admin/admin-ajax.php", "/wp-json/"];
const FALLBACK_PREFIXES = ["/wp-content/", "/wp-includes/"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }

    // PPC landing page forms → the CRM (lead-form.js).
    if (url.pathname === "/api/lead") return withHeaders(await handleLead(request, env), url);

    const to = REDIRECTS[url.pathname];
    if (to) return Response.redirect(new URL(to + url.search, url).toString(), 301);

    const base = url.pathname.endsWith("/") ? url.pathname : url.pathname + "/";
    const moved = LP_MOVED[base];
    if (moved) {
      const kw = url.searchParams.get("kw") || "";
      const target = moved[kw] || moved[""];
      url.searchParams.delete("kw");
      return Response.redirect(new URL(target + url.search, url).toString(), 301);
    }
    const variants = LP_VARIANTS[base];
    if (variants) {
      const target = variants[url.searchParams.get("kw") || ""];
      if (target) return Response.redirect(new URL(base + target + url.search, url).toString(), 302);
    }

    const origin = env.WP_ORIGIN ? new URL(env.WP_ORIGIN) : null;
    // Never proxy to ourselves (e.g. after the live domain is pointed here).
    const canProxy = origin && origin.hostname !== url.hostname;

    if (canProxy && PROXY_PREFIXES.some((p) => url.pathname.startsWith(p))) {
      return withHeaders(await proxy(request, url, origin), url);
    }

    let res = await env.ASSETS.fetch(request);
    if (
      res.status === 404 &&
      canProxy &&
      FALLBACK_PREFIXES.some((p) => url.pathname.startsWith(p))
    ) {
      res = await proxy(request, url, origin);
    }
    res = await withAdHeading(request, res, env);
    return withHeaders(res, url);
  },
};

async function proxy(request, url, origin) {
  const target = new URL(url.pathname + url.search, origin);
  const headers = new Headers(request.headers);
  headers.set("Host", origin.host);
  if (headers.has("Origin")) headers.set("Origin", origin.origin);
  const ref = headers.get("Referer");
  if (ref) {
    const r = new URL(ref);
    headers.set("Referer", new URL(r.pathname + r.search, origin).toString());
  }
  return fetch(target, {
    method: request.method,
    headers,
    body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
    redirect: "manual",
  });
}

const STAGING = "https://themotortradeaccountantscouk.wpcomstaging.com";
// The location page image kits, and the built PPC pages with their styles and images, are read from the staging
// site's admin (image uploads, and copying the landing pages into WordPress), so they allow that origin.
const STAGING_READ = ["/image-kits/", "/lp/", "/_next/", "/assets/"];

function withHeaders(res, url) {
  const cors = STAGING_READ.some((p) => url.pathname.startsWith(p));
  // PPC pages are never indexed, on any domain; the rest of the site only on the live domain.
  const robots = url.hostname.endsWith(".workers.dev") || url.pathname.startsWith("/lp/");
  if (!cors && !robots) return res;
  const out = new Response(res.body, res);
  if (robots) out.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (cors) out.headers.set("Access-Control-Allow-Origin", STAGING);
  return out;
}
