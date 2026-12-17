/* Hot & Cold: Food Safety Coach · service worker
   Precaches the whole app so every screen works offline. Same-origin GETs are
   served cache-first and refreshed in the background; page loads fall back to
   the cached index.html. Bump VERSION whenever a file in SHELL changes.
   A new version waits until the learner taps "Update now" in the app, so a
   round is never swapped out from under them. */
const VERSION = "hotcold-v3";
const SHELL = [
  "./",
  "index.html",
  "app.css",
  "tokens.css",
  "components.css",
  "fonts/fonts.css",
  "fonts/fraunces-normal-1.woff2",
  "fonts/fraunces-italic-0.woff2",
  "fonts/inter-normal-2.woff2",
  "js/content.js",
  "js/practice.js",
  "js/app.js",
  "manifest.webmanifest",
  "icons/favicon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "icons/apple-touch-icon.png",
  "assets/logo/tideline-wordmark.svg",
  "assets/logo/tideline-mark.svg",
  "manager-guide.html",
  "manager-guide.css"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(SHELL))
      // Version 1 pages have no "Update ready" message, so take over from them right away.
      .then(() => caches.has("hotcold-v1"))
      .then((fromV1) => { if (fromV1) return self.skipWaiting(); })
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "skip-waiting") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    // The app itself is index.html; other pages (the manager guide) are cached
    // under their own name. Offline, an unknown page falls back to the app.
    const isApp = url.pathname.endsWith("/") || url.pathname.endsWith("/index.html");
    const key = isApp ? "index.html" : url.pathname.slice(url.pathname.lastIndexOf("/") + 1);
    event.respondWith(
      caches.match(key, { ignoreSearch: true }).then((cached) => {
        const fresh = fetch(req).then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(key, copy)); }
          return res;
        }).catch(() => cached || caches.match("index.html"));
        return cached || fresh;
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const fresh = fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => cached);
      return cached || fresh;
    })
  );
});
