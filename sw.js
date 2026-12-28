const CACHE_NAME = "jurnal-sirgayo-v8";
const ASSETS = ["./", "./index.html", "./manifest.json", "./patch.js", "./stok.js", "./pribadi.js", "./laporan.html", "./laporan.js"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  if (e.request.url.indexOf("script" + ".google.com") !== -1) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
