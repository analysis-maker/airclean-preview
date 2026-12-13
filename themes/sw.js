/* Stayfold service worker. Network-first, same-origin GET only, scoped to this build's folder.
   It never touches cross-origin requests (Supabase, APIs), so no data responses are cached. */
const CACHE = "stayfold-shell-v3-graphite2"; // bumped so any old cached Folio icons are dropped
const SHELL = ["./", "./manifest.webmanifest?v=graphite2", "./favicon.svg?v=graphite2", "./icon-192.png?v=graphite2"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase and any other API: straight to the network
  if (!url.pathname.startsWith(new URL("./", self.location.href).pathname)) return;
  if (req.headers.has("authorization") || url.pathname.includes("/rest/") || url.pathname.includes("/auth/")) return;
  // Pages (navigations) always revalidate with the server, skipping the HTTP cache, so a plain refresh
  // picks up a new index.html and its icon links straight away. Offline, fall back to the cached shell.
  const live = req.mode === "navigate" ? fetch(req, { cache: "no-cache" }) : fetch(req);
  event.respondWith(
    live
      .then((res) => {
        if (res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("./") : Response.error()))),
  );
});
