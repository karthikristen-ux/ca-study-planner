// Offline support: keeps the app, lessons and question files on the device after the first visit.
// The page itself is fetched fresh when online (so updates arrive), and from the cache when offline.
const CACHE = 'caplanner-v2';

self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  // Plans from Kristen: always ask the network first, so a new plan shows at once; the cache is only for offline.
  if (url.pathname.startsWith('/mentor/')) {
    e.respondWith(fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; }).catch(() => caches.match(req)));
    return;
  }
  const isPage = req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('/index.html');
  if (isPage) {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; }).catch(() => caches.match(req).then((r) => r || caches.match('./'))));
    return;
  }
  const fresh = () => fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  });
  // Big binaries stay cache-first. Lessons, banks, scripts and explainers are served from the cache at once
  // and refreshed in the background, so a corrected lesson reaches the device on the next visit.
  if (/\.(onnx|bin|wasm|gguf|png|jpe?g|webp|woff2?|mp3)$/i.test(url.pathname)) { e.respondWith(caches.match(req).then((hit) => hit || fresh())); return; }
  const net = fresh();
  e.waitUntil(net.then(() => {}, () => {}));
  e.respondWith(caches.match(req).then((hit) => hit || net));
});
