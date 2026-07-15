// Reverse-proxy Worker for the AEM Edge Delivery page.
//
// Why this exists:
//   Our custom index.html (served from ./public as a static asset) references
//   AEM code/content with root-relative paths (/scripts/scripts.js, /styles/...,
//   /blocks/..., /nav.plain.html, etc.). Those files live on the AEM origin, NOT
//   in this repo. Loading them cross-origin fails because AEM's ES-module scripts
//   are served without CORS headers, so the browser blocks them and the page
//   (which is `display:none` until scripts.js runs) stays blank.
//
//   By proxying every non-asset request through THIS origin, the browser sees
//   everything as same-origin -> no CORS -> scripts run -> page renders. It also
//   transparently resolves nav/footer/fragment fetches.
//
// Routing: static assets (our index.html) are served first by Cloudflare; only
// requests with no matching asset reach this fetch handler, which forwards them
// to the AEM origin.

const AEM_ORIGIN = "main--edsue--gazal2708.aem.live";

export default {
  async fetch(request) {
    const url = new URL(request.url);

    // Rewrite the request to target the AEM origin, preserving path + query.
    url.protocol = "https:";
    url.hostname = AEM_ORIGIN;
    url.port = "";

    // Forward the request; changing the URL's hostname makes fetch send the
    // correct Host header for the upstream.
    const upstreamResponse = await fetch(new Request(url, request));

    // Return a mutable copy so the response is served from our origin.
    return new Response(upstreamResponse.body, upstreamResponse);
  },
};
