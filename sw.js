const SURUM = 'osmanli-satranci-v1';

const DOSYALAR = [
  './', './index.html', './style.css', './game.js', './sorular.js',
  './manifest.json', './icon-192.png', './icon-512.png'
];

// Bot motoru ve satranç kütüphanesi (bir kere indirilir, sonra çevrimdışı da çalışır)
const DIS_KAYNAKLAR = [
  'https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(SURUM)
      .then(async c => {
        await c.addAll(DOSYALAR);
        // Dış kaynaklardan biri indirilemezse kurulum bozulmasın
        await Promise.all(DIS_KAYNAKLAR.map(u => c.add(u).catch(() => {})));
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(adlar => Promise.all(adlar.filter(a => a !== SURUM).map(a => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

// Önce internetten dener (hep güncel sürüm), internet yoksa kayıtlı kopyayı verir
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        const kopya = r.clone();
        caches.open(SURUM).then(c => c.put(e.request, kopya)).catch(() => {});
        return r;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});