// Jena Medical Center — service worker.
// Tujuan: memenuhi syarat install PWA di Android + app shell tetap terbuka saat offline.
// Data API (tRPC Worker / Supabase) TIDAK pernah di-cache: tidak ada data pasien,
// transaksi, atau sesi yang tersimpan di Cache Storage.
const VERSION = "v1";
const SHELL_CACHE = `jena-shell-${VERSION}`;
const ASSET_CACHE = `jena-assets-${VERSION}`;
const SHELL_URLS = [
  "/index.html",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/icons/favicon-32.png",
  "/icons/apple-touch-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== ASSET_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function handleNavigate(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      // Simpan salinan app shell terbaru supaya fallback offline ikut ter-update.
      const copy = response.clone();
      const cache = await caches.open(SHELL_CACHE);
      await cache.put("/index.html", copy);
    }
    return response;
  } catch {
    const cached = await caches.match("/index.html");
    return cached ?? Response.error();
  }
}

async function handleAsset(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && response.type === "basic") {
    const copy = response.clone();
    const cache = await caches.open(ASSET_CACHE);
    await cache.put(request, copy);
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  // Hanya tangani aset statis same-origin. Cross-origin (Worker API, Supabase,
  // Google Fonts) dibiarkan lewat langsung ke jaringan.
  if (url.origin !== self.location.origin) return;
  // API same-origin (mis. saat VITE_API_URL kosong) juga tidak pernah disentuh.
  if (url.pathname.startsWith("/api/")) return;

  // Navigasi: network-first supaya index.html terbaru selalu dipakai saat online,
  // fallback ke app shell yang di-cache saat offline.
  if (request.mode === "navigate") {
    event.respondWith(handleNavigate(request));
    return;
  }

  // Aset statis same-origin (file ber-hash di /assets, ikon, manifest): cache-first.
  event.respondWith(handleAsset(request));
});
