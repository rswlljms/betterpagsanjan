/*
 * BetterPagsanjan service worker — minimal offline foundation (AGENTS.md §19).
 *
 * Strategy:
 * - Navigations: network-first, cached copy as fallback, then /offline.
 * - Static assets: stale-while-revalidate.
 * - Only same-origin GET requests are handled.
 *
 * Cached content can be stale. The /offline page says so explicitly, and
 * the /emergency page carries its own cached-copy notice.
 */
const VERSION = "v7";
const PRECACHE_NAME = `betterpagsanjan-precache-${VERSION}`;
const RUNTIME_CACHE_NAME = `betterpagsanjan-runtime-${VERSION}`;
const ACTIVE_CACHES = new Set([PRECACHE_NAME, RUNTIME_CACHE_NAME]);
const PRECACHE = [
  "/offline",
  "/emergency",
  "/manifest.webmanifest",
  "/images/favicon/favicon-192.png",
];
const MAX_RUNTIME_ENTRIES = 60;
const FALLBACK_OFFLINE_HTML =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline — BetterPagsanjan</title></head><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:3rem auto;padding:0 1rem;line-height:1.5"><h1>You are offline</h1><p>In a life-threatening emergency in Pagsanjan, call <a href="tel:911"><strong>911</strong></a> immediately.</p><p>Reconnect and reload to view the full BetterPagsanjan guide.</p></body></html>';

function isCacheable(response) {
  return Boolean(
    response &&
    response.ok &&
    response.status === 200 &&
    response.type === "basic",
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PRECACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(PRECACHE);
        const page = await cache.match("/offline");
        const css = (await page.text()).match(
          /\/_next\/static\/css\/[\w.-]+\.css/g,
        );
        if (css) await cache.addAll([...new Set(css)]).catch(() => {});
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith("betterpagsanjan-") && !ACTIVE_CACHES.has(key),
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function putAndTrim(request, responseClone) {
  const cache = await caches.open(RUNTIME_CACHE_NAME);
  await cache.put(request, responseClone);
  const keys = await cache.keys();
  while (keys.length > MAX_RUNTIME_ENTRIES) {
    const oldest = keys.shift();
    if (!oldest) break;
    await cache.delete(oldest);
  }
}

async function matchCached(request) {
  // Check runtime cache before precache so fresher online copies win over
  // install-time precached pages such as /emergency.
  const runtime = await caches.open(RUNTIME_CACHE_NAME);
  const fresh = await runtime.match(request);
  if (fresh) return fresh;
  const precache = await caches.open(PRECACHE_NAME);
  return precache.match(request);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigations: network-first with offline fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (!url.search && isCacheable(response)) {
            // Clone synchronously before returning response to respondWith().
            const copy = response.clone();
            event.waitUntil(putAndTrim(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached =
            (!url.search && (await matchCached(request))) ||
            (await matchCached("/offline"));
          if (cached) {
            const path = new URL(cached.url).pathname;
            if (path !== "/offline" && path !== "/emergency") return cached;
            // A partial Next.js bundle can replace readable offline HTML with an error.
            const html = (await cached.text())
              .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
              .replace(/<link\b[^>]*\bas="script"[^>]*>/gi, "");
            const headers = new Headers(cached.headers);
            headers.delete("Content-Encoding");
            headers.delete("Content-Length");
            headers.append("Content-Security-Policy", "script-src 'none'");
            return new Response(html, { headers });
          }
          return new Response(FALLBACK_OFFLINE_HTML, {
            status: 503,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        }),
    );
    return;
  }

  // Same-origin static assets: stale-while-revalidate.
  const isStatic =
    url.pathname.startsWith("/_next/static") ||
    /\.(css|js|woff2?|svg|png|jpe?g|webp|ico)$/.test(url.pathname);

  if (isStatic && !url.searchParams.has("q")) {
    let cacheWrite;
    const network = fetch(request).then((response) => {
      if (isCacheable(response)) {
        cacheWrite = putAndTrim(request, response.clone());
      }
      return response;
    });
    // Register waitUntil synchronously so the worker stays alive for
    // background cache refresh even when respondWith resolves from cache.
    event.waitUntil(network.then(() => cacheWrite).catch(() => {}));

    event.respondWith(
      matchCached(request).then(
        (cached) => cached ?? network.catch(() => Response.error()),
      ),
    );
  }
});
