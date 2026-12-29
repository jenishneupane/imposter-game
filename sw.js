/*
 * Offline support. Everything is saved on the first visit, then served from the
 * phone. Change VERSION each time you deploy so players get the new files.
 */
const VERSION = 'imposter-4';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/words.js', 'js/game.js', 'js/faces.js', 'js/app.js',
  'fonts/bagel-fat-one.woff2', 'fonts/gabarito.woff2',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('imposter-') && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (cache) =>
    (await cache.match(request, { ignoreSearch: true }))
    || (request.mode === 'navigate' && await cache.match('index.html'))
    || fetch(request)));
});
