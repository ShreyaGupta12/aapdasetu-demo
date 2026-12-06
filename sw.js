const CACHE = 'aapdasetu-shell-v1';
const APP_ROOT = new URL('./', self.location.href).pathname;
const CORE = [APP_ROOT, `${APP_ROOT}manifest.webmanifest`];
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(CORE);
  const shell = await cache.match(APP_ROOT);
  if (!shell) return;
  const html = await shell.text();
  const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map(match => match[1]);
  await Promise.all(assets.map(asset => cache.add(asset).catch(() => undefined)));
})()));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(event.request, copy)); }
    return response;
  }).catch(() => caches.match(APP_ROOT))));
});
