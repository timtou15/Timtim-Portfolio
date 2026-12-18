/* Service worker comum. Cada site define CACHE e FILES e depois importa este arquivo.
   Páginas, estilos e scripts: rede primeiro, cache quando estiver sem internet.
   Imagens e fontes: cache primeiro, porque quase nunca mudam. */
/* global CACHE, FILES */
const SITE = CACHE.split('@')[0];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(`${SITE}@`) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function keep(request, response) {
  if (response.ok) {
    const copy = response.clone();
    const cache = await caches.open(CACHE);
    await cache.put(request, copy);
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const font = url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com';
  if (request.method !== 'GET' || (url.origin !== location.origin && !font)) return;

  if (font || request.destination === 'image') {
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((r) => keep(request, r))));
    return;
  }
  event.respondWith(
    fetch(request).then((r) => keep(request, r)).catch(async () =>
      (await caches.match(request, { ignoreSearch: true })) || (request.mode === 'navigate' ? caches.match('index.html') : Response.error()))
  );
});
