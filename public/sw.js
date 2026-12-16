const CACHE_NAME = 'odyssey-pwa-v8-odysseus-v4';
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest?v=3',
  './pwa-192x192.png?v=3',
  './pwa-512x512.png?v=3',
  './pwa-maskable-512x512.png?v=3',
  './apple-touch-icon.png?v=3',
  './assets/aistudio/IMG_2224_4ae1ba9a.jpeg',
];

const DEV_BYPASS_PREFIXES = [
  '/src/',
  '/@vite/',
  '/@react-refresh',
  '/@fs/',
  '/@id/',
  '/node_modules/',
];

/**
 * Verifies a `.glb` HTTP response is an actual binary glTF 2.0 container (`'glTF'` magic, HTTP 200)
 * rather than an SPA HTML fallback, Git LFS text pointer, or partial/error payload.
 */
async function isValidBinaryGlbResponse(response) {
  if (!response || response.status !== 200) return false;
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('text/html') || contentType.includes('text/plain')) {
    return false;
  }
  try {
    const reader = response.clone().body?.getReader();
    if (!reader) return false;
    const header = new Uint8Array(4);
    let filled = 0;
    while (filled < 4) {
      const { value, done } = await reader.read();
      if (done || !value) break;
      const take = Math.min(4 - filled, value.byteLength);
      header.set(value.subarray(0, take), filled);
      filled += take;
    }
    try {
      await reader.cancel();
    } catch {
      // Ignore stream cancel errors
    }
    return (
      filled === 4 &&
      header[0] === 0x67 &&
      header[1] === 0x6c &&
      header[2] === 0x54 &&
      header[3] === 0x46
    );
  } catch {
    return false;
  }
}

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  const isSameOrigin = url.origin === self.location.origin;

  // Never intercept or cache Vite dev server source/module requests
  if (isSameOrigin && DEV_BYPASS_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
    return;
  }

  // Navigation requests: network first bypassing HTTP cache so GitHub Pages updates activate immediately
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html').then((cached) => cached || caches.match('./')))
    );
    return;
  }

  // Binary 3D character/prop models (`.glb`): validate binary `'glTF'` magic before caching or serving,
  // and honor `{ cache: 'reload' | 'no-store' }` so clicking Retry always reaches the network cleanly.
  if (isSameOrigin && /\.glb$/i.test(url.pathname)) {
    const bypassCache = request.cache === 'reload' || request.cache === 'no-store';
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        if (!bypassCache) {
          const cached = await cache.match(request);
          if (cached) {
            if (await isValidBinaryGlbResponse(cached)) {
              return cached;
            }
            await cache.delete(request);
          }
        }
        try {
          const networkResponse = await fetch(
            bypassCache ? new Request(request, { cache: 'no-store' }) : request
          );
          if (await isValidBinaryGlbResponse(networkResponse)) {
            await cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch (err) {
          const fallback = await cache.match(request);
          if (fallback && (await isValidBinaryGlbResponse(fallback))) {
            return fallback;
          }
          throw err;
        }
      })()
    );
    return;
  }

  // Scripts & stylesheets: network-first bypassing HTTP cache so new deployments appear immediately
  const isCodeAsset =
    isSameOrigin &&
    (request.destination === 'script' ||
      request.destination === 'style' ||
      /\.(?:js|mjs|ts|tsx|css)$/.test(url.pathname));

  if (isCodeAsset) {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Same-origin media/icons & Google Fonts: stale-while-revalidate
  const isGoogleFont =
    url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com';

  if (isSameOrigin || isGoogleFont) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && (response.ok || response.type === 'opaque')) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
  }
});
