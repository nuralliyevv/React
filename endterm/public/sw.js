const CACHE = 'urban-garden-shell-v1';
const BASE_URL = self.registration.scope;
const SHELL = ['', 'index.html', 'manifest.webmanifest', 'sprout.svg', 'offline.html'].map((path) =>
  new URL(path, BASE_URL).toString(),
);
self.addEventListener('install', (event) =>
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL))),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      ),
  ),
);
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const url = new URL(request.url);

  if (request.mode === 'navigate')
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(new URL('index.html', BASE_URL), copy));
          return response;
        })
        .catch(
          async () =>
            (await caches.match(new URL('index.html', BASE_URL))) ||
            caches.match(new URL('offline.html', BASE_URL)),
        ),
    );
  else if (url.pathname.startsWith('/api/'))
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request)),
    );
  else
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
});
