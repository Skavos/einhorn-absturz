// Starts from the copy on the phone and fetches a newer one in the background for the next start.
// All games under this address share one cache storage: only touch the one named here.
const CACHE = 'einhorn-absturz', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(async c => { const kept = await c.match(key), fresh = fetch(key, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; }); if (!kept) return fresh; e.waitUntil(fresh.catch(() => {})); return kept; }));
});
