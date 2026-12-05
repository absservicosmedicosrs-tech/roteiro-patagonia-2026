const CACHE_NAME = 'patagonia-2026-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './data/guide.enc.json',
  './data/voucher-balmaceda-27-12.enc.json',
  './maps/map-01.jpg',
  './maps/map-02.jpg',
  './maps/map-03.jpg',
  './maps/map-04.jpg',
  './maps/map-05.jpg',
  './maps/map-06.jpg',
  './maps/map-07.jpg',
  './maps/map-08.jpg',
  './maps/map-09.jpg',
  './maps/map-10.jpg',
  './maps/map-11.jpg',
  './maps/map-12.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const isDocument = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');

  if (isDocument) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
