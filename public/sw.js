// Solar Master Chef Service Worker — App-shell & Offline Cache
// Version: smc-pwa-v1
/* global self, caches, fetch, Response, URL, console */

const CACHE_VERSION = 'smc-pwa-v1';
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;

// Core app shell resources to cache on install
const APP_SHELL_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.svg',
  '/icon-512.svg',
];

// Offline fallback HTML response when both network and cache miss for navigation
const OFFLINE_FALLBACK_HTML = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Ngoại tuyến — Solar Master Chef</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      background: #fef3c7;
      color: #92400e;
      text-align: center;
      padding: 1rem;
    }
    .card {
      background: #ffffff;
      border-radius: 1rem;
      padding: 2rem;
      max-width: 400px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      border: 1px solid #fde68a;
    }
    h1 { font-size: 1.5rem; margin-bottom: 0.5rem; color: #b45309; }
    p { color: #4b5563; font-size: 0.95rem; line-height: 1.5; }
    button {
      margin-top: 1rem;
      background: #d97706;
      color: #ffffff;
      border: none;
      border-radius: 0.5rem;
      padding: 0.75rem 1.5rem;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #b45309; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Đang ngoại tuyến</h1>
    <p>Bạn đang không có kết nối mạng. Ứng dụng Solar Master Chef và dữ liệu phiên của bạn vẫn được bảo toàn an toàn.</p>
    <button onclick="window.location.reload()">Thử tải lại</button>
  </div>
</body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => {
        return cache.addAll(APP_SHELL_URLS).catch((err) => {
          console.warn('[SW] Core precache partial failure:', err);
        });
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name.startsWith('smc-pwa-') && name !== SHELL_CACHE && name !== RUNTIME_CACHE)
            .map((name) => {
              return caches.delete(name);
            }),
        );
      })
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle GET requests
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  // Ignore non-http(s) schemes (e.g. chrome-extension://)
  if (!url.protocol.startsWith('http')) {
    return;
  }

  // API calls are strictly network-only (never cached)
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // Navigation requests (HTML pages) -> Network-first with App-Shell fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const clone = networkResponse.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, clone));
          }
          return networkResponse;
        })
        .catch(async () => {
          // Fallback to runtime cached page or shell index.html
          const cachedResponse = await caches.match(request);
          if (cachedResponse) {
            return cachedResponse;
          }
          const shellIndex = (await caches.match('/index.html')) || (await caches.match('/'));
          if (shellIndex) {
            return shellIndex;
          }
          return new Response(OFFLINE_FALLBACK_HTML, {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });
        }),
    );
    return;
  }

  // Static Assets (CSS, JS, Fonts, Images) -> Cache-first with network fallback
  const isStaticAsset =
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/assets/') ||
      url.pathname.endsWith('.js') ||
      url.pathname.endsWith('.css') ||
      url.pathname.endsWith('.svg') ||
      url.pathname.endsWith('.json') ||
      url.pathname.endsWith('.woff2') ||
      url.pathname.endsWith('.png'));

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const clone = networkResponse.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, clone));
          }
          return networkResponse;
        });
      }),
    );
    return;
  }

  // Default: Network with Cache fallback
  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.ok) {
          const clone = networkResponse.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, clone));
        }
        return networkResponse;
      })
      .catch(() => caches.match(request)),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'GET_VERSION') {
    if (event.ports && event.ports[0]) {
      event.ports[0].postMessage({ version: CACHE_VERSION });
    }
  }
});
