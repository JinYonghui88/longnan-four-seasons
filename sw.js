// Cache just this game's self-contained, public HTML. Never cache redirects or login pages.
const home = new URL('./', self.registration.scope).href;
const name = 'longnan-v-2a4ec91d9884';
async function refresh(request) {
  const response = await fetch(request);
  if (
    response.ok &&
    !response.redirected &&
    response.type === 'basic' &&
    response.headers.get('content-type')?.includes('text/html')
  ) {
    const copy = response.clone();
    if ((await copy.text()).includes('id="menuMobile"')) {
      try {
        const cache = await caches.open(name);
        await cache.put(home, response.clone());
      } catch {}
    }
  }
  return response;
}
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      try {
        await refresh(new Request(home, { cache: 'reload', credentials: 'omit' }));
      } catch {}
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      if (await caches.match(home, { cacheName: name }))
        for (const key of await caches.keys())
          if (key.startsWith('longnan-v-') && key !== name) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (e) => {
  const request = e.request,
    url = new URL(request.url);
  if (request.method !== 'GET' || request.mode !== 'navigate' || url.origin + url.pathname !== home) return;
  const update = refresh(request);
  e.waitUntil(
    update.then(
      () => {},
      () => {},
    ),
  );
  e.respondWith(
    (async () =>
      (await caches.match(home, { cacheName: name })) || (await caches.match(home)) || (await update))(),
  );
});
