// Red primero: siempre se ve la última versión, y sin señal se abre la guardada.
const CACHE = 'modo-avion-18b';
const SHELL = ['./', 'escuela/', 'instructor/', 'backend.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/logo.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/firebase-config.json')) return;
  // GitHub Pages deja guardar cada archivo 10 minutos: con no-cache se le pregunta siempre si cambió.
  const red = e.request.mode === 'navigate' ? fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'manual' }) : fetch(e.request, { cache: 'no-cache' });
  e.respondWith(red.then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
