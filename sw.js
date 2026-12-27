/* yogaZgeo: ambil versi terbaru dulu, pakai salinan hanya bila tanpa internet */
const CACHE = 'yogazgeo-jaringan-dulu';

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(
    ['./', './index.html', './manifest.webmanifest'].map(u => c.add(new Request(u, { cache: 'reload' })))
  )));
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req, { cache: 'no-cache' });
      if (res.ok) cache.put(req, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const saved = await cache.match(req, { ignoreSearch: true })
        || (req.mode === 'navigate' && await cache.match('./index.html'));
      if (saved) return saved;
      throw err;
    }
  })());
});
