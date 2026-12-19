/* Typing Master service worker.
   Strategy: always try the network first, so every website change shows up in
   the app immediately. The cache is only a fallback for offline launches.
   This keeps the installed Windows/store app in sync with the live site. */

const CACHE = "typing-master-v1";
const OFFLINE_URLS = ["/", "/offline.html"];
const PRECACHE = ["/", "/offline.html", "/manifest.webmanifest", "/favicon.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.allSettled(PRECACHE.map((u) => cache.add(new Request(u, { cache: "reload" })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    // Cross-origin (fonts, Supabase, analytics): network only.
    return;
  }

  if (req.mode === "navigate") {
    // Navigation preload keeps launches fast and always fresh from the network.
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE);
          const cached = await cache.match(req);
          return cached || (await cache.match("/")) || (await cache.match("/offline.html")) || Response.error();
        })
    );
    return;
  }

  // Static assets: network first too (fresh build hashes change on every deploy),
  // falling back to cache when offline.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(async () => (await caches.open(CACHE)).match(req) || Response.error())
  );
});
