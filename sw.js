const CACHE_NAME = 'patagonia-2026-v26';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './data/guide.enc.json',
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
  './photos/punta-arenas-cemiterio.jpg'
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
  const isEncData = new URL(req.url).pathname.endsWith('.enc.json');

  if (isDocument || isEncData) {
    event.respondWith(
      fetch(req)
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
