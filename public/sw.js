// TJ Sticktopia Instant Offline-First Service Worker (iPad/iPhone Safari Home Screen & Android PWA)
const CACHE_NAME = '__CACHE_VERSION__';
const FALLBACK_CORE = [
  '/',
  '/?source=pwa',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon-180.png',
];

const INJECTED_PRECACHE = '__PRECACHE_URLS__';
const PRECACHE_URLS = Array.isArray(INJECTED_PRECACHE) ? INJECTED_PRECACHE : FALLBACK_CORE;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Never intercept direct Android APK downloads
  if (url.pathname.endsWith('.apk')) return;

  // INSTANT OFFLINE-FIRST NAVIGATION:
  // Launching from iPad/iPhone Home Screen (/?source=pwa or /) returns cached index.html
  // in ~5ms even when the server/PC is completely turned off, and refreshes in the background when online!
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached =
          (await cache.match('/index.html')) ||
          (await cache.match('/')) ||
          (await cache.match(request));

        const networkUpdate = fetch(request)
          .then((response) => {
            if (response && response.status === 200) {
              cache.put('/index.html', response.clone());
              cache.put('/', response.clone());
            }
            return response;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(networkUpdate);
          return cached;
        }

        const fresh = await networkUpdate;
        return fresh || Response.error();
      })
    );
    return;
  }

  // Cache-first for all hashed JS, CSS, SVG, and PNG app assets (zero network required!)
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    })
  );
});
