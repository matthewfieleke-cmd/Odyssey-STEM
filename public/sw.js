const CACHE_NAME = 'odyssey-pwa-v14-odie-return-to-hall';
const PRECACHE_URLS = [
  './',
  './index.html',
  './privacy.html',
  './favicon.ico?v=4',
  './manifest.webmanifest?v=4',
  './pwa-192x192.png?v=4',
  './pwa-512x512.png?v=4',
  './pwa-maskable-512x512.png?v=4',
  './apple-touch-icon.png?v=4',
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
 * Large binary 3D models & streaming media MUST bypass the Service Worker so
 * mobile WebKit (iOS Safari / Chrome on iOS, especially Incognito/Private mode)
 * never stalls on ReadableStream.tee() backpressure, HTTP 206 Range responses,
 * or ephemeral Cache Storage quota limits.
 */
const STREAM_BYPASS_EXT_RE = /\.(?:glb|gltf|mp4|webm|m4v|mov|mp3|ogg|wav)$/i;

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)))
      )
      .then(() => self.skipWaiting())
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

function safeCachePut(cacheKey, response) {
  if (!response) return;
  // Never attempt to cache HTTP 206 Partial Content or non-200 error responses
  if (response.status !== 200 && response.type !== 'opaque') return;
  try {
    const copy = response.clone();
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.put(cacheKey, copy))
      .catch(() => {
        // Ignore Incognito / private-browsing Cache Storage quota rejections
      });
  } catch {
    // Ignore clone/stream errors
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never intercept Range requests (HTML5 video/audio streaming)
  if (request.headers.has('range')) return;

  const isSameOrigin = url.origin === self.location.origin;

  // Never intercept or cache Vite dev server source/module requests
  if (isSameOrigin && DEV_BYPASS_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
    return;
  }

  // Never intercept large binary 3D models (`.glb`) or video/audio files:
  // let the browser's native HTTP/2 pipeline & HTTP cache handle them directly.
  if (isSameOrigin && STREAM_BYPASS_EXT_RE.test(url.pathname)) {
    return;
  }

  // Navigation requests: network first bypassing HTTP cache so updates activate immediately
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          if (response && response.ok) {
            safeCachePut('./index.html', response);
          }
          return response;
        })
        .catch(() => caches.match('./index.html').then((cached) => cached || caches.match('./')))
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
            safeCachePut(request, response);
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Same-origin images/icons & Google Fonts: stale-while-revalidate
  const isGoogleFont =
    url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com';

  if (isSameOrigin || isGoogleFont) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && (response.ok || response.type === 'opaque')) {
              safeCachePut(request, response);
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
  }
});
