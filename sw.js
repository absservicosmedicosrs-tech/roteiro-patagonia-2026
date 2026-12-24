const CACHE_NAME = 'patagonia-2026-v36';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './data/guide.enc.json'
];
const EXTRA_ASSETS = [
  './data/hotel-ultima-esperanza-26-29.enc.json',
  './data/hotel-la-estepa-29-31.enc.json',
  './data/hotel-casa-do-fiorde-31-02.enc.json',
  './data/hotel-isla-rey-jorge-02-03.enc.json',
  './data/voucher-balmaceda-27-12.enc.json',
  './data/voucher-safari-azul-30-12.enc.json',
  './data/voucher-minitrekking2-30-12.enc.json',
  './data/voucher-minitrekking2-oficial-784722.enc.json',
  './data/email-pedido-nomes-784722.enc.json',
  './data/email-confirmacao-nomes-784722.enc.json',
  './data/mapa-oficial-torres-del-paine.enc.json',
  './data/ingressos-torres-del-paine-28-12.enc.json',
  './data/ingressos-los-glaciares-30-12.enc.json',
  './data/doc-id-arthur.enc.json',
  './data/doc-id-brunna.enc.json',
  './data/doc-id-thiago.enc.json',
  './data/doc-id-amanda.enc.json',
  './data/doc-id-alexandre.enc.json',
  './data/doc-id-carla-frente.enc.json',
  './data/doc-id-carla-verso.enc.json',
  './data/doc-id-bruno-passaporte.enc.json',
  './data/doc-id-bruno-cnh.enc.json',
  './data/doc-id-ieda.enc.json',
  './data/seguro-arthur-apolice.enc.json',
  './data/seguro-arthur-certificado.enc.json',
  './data/seguro-brunna-apolice.enc.json',
  './data/seguro-brunna-certificado.enc.json',
  './data/seguro-thiago-apolice.enc.json',
  './data/seguro-thiago-certificado.enc.json',
  './data/seguro-amanda-apolice.enc.json',
  './data/seguro-amanda-certificado.enc.json',
  './data/seguro-alexandre-apolice.enc.json',
  './data/seguro-alexandre-certificado.enc.json',
  './data/seguro-carla-apolice.enc.json',
  './data/seguro-carla-certificado.enc.json',
  './data/seguro-bruno-apolice.enc.json',
  './data/seguro-bruno-certificado.enc.json',
  './data/seguro-ieda-apolice.enc.json',
  './data/seguro-ieda-certificado.enc.json',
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
  './maps/map-12.jpg',
  './photos/perito-moreno-wall.jpg',
  './photos/perito-moreno-trekking.jpg',
  './photos/el-calafate-lago.jpg',
  './photos/el-chalten-fitz-roy.jpg',
  './photos/torres-laguna-azul.jpg',
  './photos/torres-cuernos-pehoe.jpg',
  './photos/torres-salto-grande.jpg',
  './photos/torres-lago-grey.jpg',
  './photos/torres-lago-sarmiento.jpg',
  './photos/torres-cascada-paine.jpg',
  './photos/torres-laguna-amarga.jpg',
  './photos/torres-mirador-nordenskjold.jpg',
  './photos/torres-pudeto.jpg',
  './photos/torres-ponte-weber.jpg',
  './photos/torres-rio-serrano.jpg',
  './photos/laguna-sofia-1.jpg',
  './photos/cueva-del-milodon.jpg',
  './photos/glaciar-balmaceda.jpg',
  './photos/glaciar-serrano.jpg',
  './photos/torres-stop3-laguna-azul.jpg',
  './photos/torres-stop7-salto-grande.jpg',
  './photos/torres-stop8-hosteria-pehoe.jpg',
  './photos/torres-stop9-lago-grey.jpg',
  './photos/natales-muelle-historico.jpg',
  './photos/natales-costanera.jpg',
  './photos/el-chalten-povoado.jpg',
  './photos/el-chalten-placa-entrada.jpg',
  './photos/el-calafate-laguna-nimez.jpg',
  './photos/el-calafate-centro.jpg',
  './photos/el-calafate-glaciarium.jpg',
  './photos/punta-arenas-zona-franca.jpg',
  './photos/punta-arenas-cerro-cruz.jpg',
  './photos/punta-arenas-plaza-munoz.jpg',
  './photos/punta-arenas-cemiterio.jpg',
  './photos/vinho-01-sibaris.jpg',
  './photos/vinho-02-castillo-molina.jpg',
  './photos/vinho-03-misiones-cuvee.jpg',
  './photos/vinho-04-casillero-privada.jpg',
  './photos/vinho-05-leyda-reserva.jpg',
  './photos/vinho-06-santa-ema.jpg',
  './photos/vinho-07-toro-piedra.jpg',
  './photos/vinho-08-tarapaca.jpg',
  './photos/vinho-09-queulat.jpg',
  './photos/vinho-10-errazuriz-max.jpg',
  './photos/vinho-11-1865.jpg',
  './photos/vinho-12-marques-casa-concha.jpg',
  './photos/vinho-13-perez-cruz.jpg',
  './photos/vinho-14-montes-alpha.jpg',
  './photos/vinho-15-ventisquero-grey.jpg'
];

function fetchWithTimeout(req, ms, extraOpts) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  const target = (extraOpts && typeof req !== 'string') ? req.url : req;
  return fetch(target, Object.assign({}, extraOpts || {}, { signal: ctrl.signal })).finally(() => clearTimeout(id));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.all(CORE_ASSETS.map(async (u) => {
        const res = await fetch(u, { cache: 'no-cache' });
        if (!res || res.status !== 200) throw new Error('CORE_FETCH_FAILED:' + u);
        await cache.put(u, res);
      }));
      // Cache remaining 86 encrypted docs & photos in resilient batches so 1 slow file never aborts SW install
      const batchSize = 8;
      for (let i = 0; i < EXTRA_ASSETS.length; i += batchSize) {
        const slice = EXTRA_ASSETS.slice(i, i + batchSize);
        await Promise.allSettled(slice.map(async (url) => {
          const hit = await cache.match(url);
          if (hit) return;
          const res = await fetch(url);
          if (res && res.status === 200) await cache.put(url, res);
        }));
      }
      await self.skipWaiting();
    })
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

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isDocument = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  const isGuideJson = url.pathname.endsWith('/guide.enc.json');

  // Network-first with 3.5s lie-fi timeout + HTTP cache revalidation for HTML shell and guide.enc.json (so updates appear immediately and weak 3G in Patagonia never hangs!)
  if (isDocument || isGuideJson) {
    event.respondWith(
      fetchWithTimeout(req, 3500, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || (isDocument ? caches.match('./index.html') : undefined)))
    );
    return;
  }

  // Cache-first for encrypted vouchers/docs, maps, icons and photos (instant offline opening at park gates!)
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetchWithTimeout(req, 8000).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
