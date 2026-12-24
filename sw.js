/* Offline support: serve from cache immediately, refresh the cache in the background. */
const CACHE = 'cs2030-v2.1';
const CORE = ['./', './index.html', './assets/app.css', './assets/app.js', './data/curriculum.js', './data/exams.js', './data/reference.js', './data/diagnostic.js', './data/glossary.js', './data/coursemap.js', './manifest.webmanifest', './assets/icon.svg'].concat([1, 2, 3, 4, 5, 6, 7, 8].map((n) => './data/lessons/day0' + n + '.js'));
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => {
    const net = fetch(req).then((res) => { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })));
});
