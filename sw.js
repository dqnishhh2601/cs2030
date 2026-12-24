/* Offline support: network first, saved copy as a fallback. */
const CACHE = 'cs2030-v3-d30';
const CORE = ['./', './index.html', './assets/app.css', './assets/app.js', './data/curriculum.js', './data/exams.js', './data/reference.js', './data/diagnostic.js', './data/glossary.js', './data/coursemap.js', './manifest.webmanifest', './assets/icon.svg'].concat(Array.from({ length: 30 }, (_, i) => './data/lessons/day' + String(i + 1).padStart(2, '0') + '.js'));
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // network first (so updates show at once), saved copy after 3 s or when offline
  e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true }).then((hit) => {
    const net = fetch(req).then((res) => { if (res && res.ok) c.put(req, res.clone()); return res; });
    if (!hit) return net;
    const late = new Promise((ok) => setTimeout(() => ok(hit), 3000));
    return Promise.race([net.catch(() => hit), late]);
  })));
});
