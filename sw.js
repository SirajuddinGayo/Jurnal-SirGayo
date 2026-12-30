const CACHE_NAME = "jurnal-sirgayo-v28";

const ASSETS = [
  "./",
  "./akses.js",
  "./cek-bom.js",
  "./gudang.html",
  "./hpp.js",
  "./index.html",
  "./manifest.json",
  "./patch.js",
  "./pribadi.js",
  "./riwayat.js",
  "./laporan.html",
  "./laporan.js",
  "./grafik-pribadi.js",
  "./neraca.js",
  "./stok.js"
  
];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  if (e.request.url.includes("script." + "google.com")) return;
  e.respondWith(
    fetch(e.request, { cache: "no-store" })
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
