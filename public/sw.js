// Solar Master Chef Service Worker — App-shell & Fail-closed Offline Cache (CODE-01 R1)
/* global self, caches, fetch, Response, URL */

// __SMC_SW_MANIFEST_START__
const CACHE_VERSION = 'smc-pwa-dev';
const PRECACHE_RELATIVE_URLS = [
  '',
  'index.html',
  'manifest.json',
  'icon-192.svg',
  'icon-512.svg',
];
// __SMC_SW_MANIFEST_END__

const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;
const PRECACHE_SET = new Set(PRECACHE_RELATIVE_URLS);

const DENYLIST_PREFIXES = ['api/', 'content/', 'research/', 'docs/'];
const ALLOWLISTED_ASSET_PATTERN =
  /^assets\/[A-Za-z0-9._-]+\.(?:js|css|woff2?|svg|png|webp)$/;
const ALLOWLISTED_ICON_SPRITE_PATTERN =
  /^ingredient-icons\/[A-Za-z0-9._-]+\.svg$/;

// Truthful offline fallback HTML when both network and precached app-shell are unavailable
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
      max-width: 440px;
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
    <p>Thiết bị hiện không có kết nối mạng. Ứng dụng không chủ động xóa dữ liệu phiên đã lưu trên trình duyệt khi mất mạng, nhưng bộ nhớ cục bộ vẫn chịu giới hạn dung lượng (quota), cơ chế dọn dẹp của trình duyệt hoặc chế độ ẩn danh. Khuyên dùng tính năng xuất JSON để sao lưu bền vững.</p>
    <button onclick="window.location.reload()">Thử tải lại</button>
  </div>
</body>
</html>`;

function getScopeUrl() {
  const rawScope =
    self.registration && self.registration.scope
      ? self.registration.scope
      : new URL('./', self.location.href).href;
  const parsed = new URL(rawScope, self.location.href);
  if (!parsed.pathname.endsWith('/')) {
    parsed.pathname += '/';
  }
  parsed.search = '';
  parsed.hash = '';
  return parsed;
}

function resolveRequiredPrecacheUrls(scopeUrl) {
  return PRECACHE_RELATIVE_URLS.map((relPath) => new URL(relPath, scopeUrl.href).href);
}

function extractInScopeRelativePath(url, scopeUrl) {
  if (url.origin !== scopeUrl.origin) {
    return null;
  }
  const scopePath = scopeUrl.pathname;
  const scopeWithoutTrailingSlash =
    scopePath.length > 1 ? scopePath.slice(0, -1) : scopePath;

  if (scopePath.length > 1 && url.pathname === scopeWithoutTrailingSlash) {
    return '';
  }
  if (!url.pathname.startsWith(scopePath)) {
    return null;
  }
  return url.pathname.slice(scopePath.length);
}

function isDeniedRelativePath(relPath, pathname) {
  if (pathname.startsWith('/api/')) {
    return true;
  }
  return DENYLIST_PREFIXES.some(
    (prefix) => relPath === prefix.slice(0, -1) || relPath.startsWith(prefix),
  );
}

function isAllowlistedPublicAsset(relPath, url) {
  if (url.search) {
    return false;
  }
  if (PRECACHE_SET.has(relPath)) {
    return true;
  }
  if (ALLOWLISTED_ASSET_PATTERN.test(relPath)) {
    return true;
  }
  if (ALLOWLISTED_ICON_SPRITE_PATTERN.test(relPath)) {
    return true;
  }
  return false;
}

function isCacheableResponse(response) {
  return Boolean(
    response &&
      response.ok &&
      response.status === 200 &&
      (!response.type || response.type === 'basic' || response.type === 'default'),
  );
}

self.addEventListener('install', (event) => {
  const installTask = (async () => {
    const scopeUrl = getScopeUrl();
    const requiredUrls = resolveRequiredPrecacheUrls(scopeUrl);
    const cache = await caches.open(SHELL_CACHE);
    // R1-05: Do NOT catch/swallow required precache errors; failed addAll must abort install
    await cache.addAll(requiredUrls);
    await self.skipWaiting();
  })();

  event.waitUntil(installTask);
});

self.addEventListener('activate', (event) => {
  const activateTask = (async () => {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames
        .filter(
          (name) =>
            name.startsWith('smc-pwa-') &&
            name !== SHELL_CACHE &&
            name !== RUNTIME_CACHE,
        )
        .map((name) => caches.delete(name)),
    );
    await self.clients.claim();
  })();

  event.waitUntil(activateTask);
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') {
    return;
  }

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return;
  }

  const scopeUrl = getScopeUrl();
  const relPath = extractInScopeRelativePath(url, scopeUrl);
  if (relPath === null) {
    return;
  }

  // R1-03: Never intercept or cache API, content, research, or docs paths
  if (isDeniedRelativePath(relPath, url.pathname)) {
    return;
  }

  // Navigation requests (SPA routes within scope): network-first, shell fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request);
          // Only refresh canonical index.html when navigating to clean root/index without query params
          if (
            isCacheableResponse(networkResponse) &&
            !url.search &&
            (relPath === '' || relPath === 'index.html')
          ) {
            const indexUrl = new URL('index.html', scopeUrl.href).href;
            const clone = networkResponse.clone();
            const writePromise = caches
              .open(SHELL_CACHE)
              .then((cache) => cache.put(indexUrl, clone));
            event.waitUntil(writePromise);
            await writePromise;
          }
          return networkResponse;
        } catch {
          const indexUrl = new URL('index.html', scopeUrl.href).href;
          const shellMatch =
            (await caches.match(indexUrl)) || (await caches.match(scopeUrl.href));
          if (shellMatch) {
            return shellMatch;
          }
          return new Response(OFFLINE_FALLBACK_HTML, {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });
        }
      })(),
    );
    return;
  }

  // R1-03: Fail-closed static allowlist; non-allowlisted GET stays strictly network-only
  if (!isAllowlistedPublicAsset(relPath, url)) {
    return;
  }

  event.respondWith(
    (async () => {
      const cachedResponse = await caches.match(request);
      if (cachedResponse) {
        return cachedResponse;
      }

      const networkResponse = await fetch(request);
      if (isCacheableResponse(networkResponse)) {
        const clone = networkResponse.clone();
        // R1-04: Bind runtime cache write to FetchEvent lifetime
        const writePromise = caches
          .open(RUNTIME_CACHE)
          .then((cache) => cache.put(request, clone));
        event.waitUntil(writePromise);
        await writePromise;
      }
      return networkResponse;
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    event.waitUntil(self.skipWaiting());
  }
  if (event.data && event.data.type === 'GET_VERSION') {
    if (event.ports && event.ports[0]) {
      event.ports[0].postMessage({
        version: CACHE_VERSION,
        scope: getScopeUrl().pathname,
      });
    }
  }
});
