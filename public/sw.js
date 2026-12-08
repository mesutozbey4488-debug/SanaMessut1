// SanaMessut çevrimdışı service worker'ı.
// Uygulama kabuğunu, statik dosyaları, yazı tiplerini ve kelime görsellerini önbelleğe alır.
// Supabase veri/kimlik doğrulama istekleri asla önbelleklenmez.
const CACHE = 'sanamessut-v3';
const SHELL_URLS = ['/', '/index.html', '/manifest.json'];
const DATA_PATHS = ['/auth/v1/', '/rest/v1/', '/functions/v1/', '/realtime/'];
const MAX_CACHE_ENTRIES = 400;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.allSettled(
        SHELL_URLS.map((url) => cache.add(new Request(url, { cache: 'reload' }))),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

async function trimCache(cache) {
  const keys = await cache.keys();
  if (keys.length <= MAX_CACHE_ENTRIES) return;
  await Promise.all(
    keys.slice(0, keys.length - MAX_CACHE_ENTRIES).map((key) => cache.delete(key)),
  );
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (DATA_PATHS.some((path) => url.pathname.startsWith(path))) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request);
        } catch {
          const cache = await caches.open(CACHE);
          return (
            (await cache.match('/index.html')) ||
            (await cache.match('/')) ||
            Response.error()
          );
        }
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok) {
          await cache.put(request, response.clone());
          await trimCache(cache);
        }
        return response;
      } catch {
        return cached || Response.error();
      }
    })(),
  );
});
