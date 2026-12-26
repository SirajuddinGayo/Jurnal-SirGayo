const CACHE_NAME = "jurnal-sirgayo-v3";
const ASSETS = ["./", "./index.html", "./manifest.json", "./patch.js", "./laporan.html", "./laporan.js"];


self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)));
});

self.addEventListener("fetch", e => {
  if (e.request.url.indexOf("script" + ".google.com") !== -1) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
