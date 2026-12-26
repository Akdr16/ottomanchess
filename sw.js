const SURUM = 'osmanli-satranci-v15';

const DOSYALAR = [
  './', './index.html', './style.css', './game.js', './online.js', './sorular.js',
  './manifest.json', './icon-192.png', './icon-512.png', './gorsel.js', './saat.js', './arayuz.js', './arayuz.css',
  './efekt.js', './altbar.js', './lobi.js', './ekstra.js'
];

const DIS_KAYNAKLAR = [
  'https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(SURUM)
      .then(async c => {
        await c.addAll(DOSYALAR);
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

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const izinli = url.origin === self.location.origin
    || url.hostname === 'cdnjs.cloudflare.com'
    || url.hostname === 'www.gstatic.com';
  if (!izinli) return;   // Firestore/Auth istekleri service worker'a takılmasın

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