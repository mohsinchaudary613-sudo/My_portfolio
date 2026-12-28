// Keeps the page ready, so old chats open without internet. Questions always go to the server.
const NAME = 'mohsin-ai-1', FILES = ['/', '/manifest.webmanifest', '/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok && FILES.includes(u.pathname)) { const copy = r.clone(); caches.open(NAME).then(c => c.put(u.pathname, copy)); } return r; }).catch(async () => (await caches.match(u.pathname)) || (e.request.mode === 'navigate' && await caches.match('/')) || Response.error()));
});
