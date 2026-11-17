import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as fsp from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import * as vm from 'node:vm';
import {
  normalizeBasePath,
  resolveServiceWorkerPaths,
  registerServiceWorker,
  unregisterServiceWorker,
  getServiceWorkerStatus,
} from '../src/pwa/registerServiceWorker.ts';
import { stampServiceWorkerBuild } from '../scripts/stamp-sw-build.ts';
import { forbiddenSentinels, forbiddenPatterns } from '../scripts/assert-public-dist.mjs';
import { createSessionRepository, type SessionDraft } from '../src/repositories/session.ts';

interface MockCacheOptions {
  failAddAll?: boolean;
  putDelayGate?: Promise<void>;
}

function createServiceWorkerHarness(
  swSource: string,
  options: {
    scope?: string;
    scriptUrl?: string;
    fetchImpl?: (input: Request | string) => Promise<Response>;
    cacheOptions?: MockCacheOptions;
  } = {},
) {
  const scope = options.scope ?? 'https://chef.example/';
  const scriptUrl = options.scriptUrl ?? `${scope.replace(/\/?$/, '/')}sw.js`;
  const listeners = new Map<string, Array<(event: unknown) => void>>();
  const stores = new Map<string, Map<string, Response>>();

  const skipWaiting = vi.fn().mockResolvedValue(undefined);
  const clientsClaim = vi.fn().mockResolvedValue(undefined);
  const addAllSpy = vi.fn();
  const putSpy = vi.fn();
  const deleteCacheSpy = vi.fn();

  const normalizeKey = (reqOrUrl: Request | string): string => {
    const raw = typeof reqOrUrl === 'string' ? reqOrUrl : reqOrUrl.url;
    return new URL(raw, scope).href;
  };

  const cachesMock = {
    async open(cacheName: string) {
      let store = stores.get(cacheName);
      if (!store) {
        store = new Map<string, Response>();
        stores.set(cacheName, store);
      }
      return {
        async addAll(urls: string[]) {
          addAllSpy(cacheName, urls);
          if (options.cacheOptions?.failAddAll) {
            throw new TypeError('Failed to fetch required app-shell bundle');
          }
          for (const u of urls) {
            const full = normalizeKey(u);
            store!.set(
              full,
              new Response(`precached:${full}`, {
                status: 200,
                headers: {
                  'Content-Type': full.endsWith('.html') || full.endsWith('/')
                    ? 'text/html; charset=utf-8'
                    : 'application/javascript',
                },
              }),
            );
          }
        },
        async put(reqOrUrl: Request | string, response: Response) {
          const key = normalizeKey(reqOrUrl);
          putSpy(cacheName, key);
          if (options.cacheOptions?.putDelayGate) {
            await options.cacheOptions.putDelayGate;
          }
          store!.set(key, response.clone());
        },
        async match(reqOrUrl: Request | string) {
          const key = normalizeKey(reqOrUrl);
          const hit = store!.get(key);
          return hit ? hit.clone() : undefined;
        },
      };
    },
    async match(reqOrUrl: Request | string) {
      const key = normalizeKey(reqOrUrl);
      for (const store of stores.values()) {
        const hit = store.get(key);
        if (hit) {
          return hit.clone();
        }
      }
      return undefined;
    },
    async keys() {
      return [...stores.keys()];
    },
    async delete(cacheName: string) {
      deleteCacheSpy(cacheName);
      return stores.delete(cacheName);
    },
  };

  const fetchMock = vi.fn(async (input: Request | string) => {
    if (options.fetchImpl) {
      return options.fetchImpl(input);
    }
    const href = typeof input === 'string' ? input : input.url;
    return new Response(`network:${href}`, {
      status: 200,
      headers: { 'Content-Type': 'application/javascript' },
    });
  });

  const selfObj = {
    location: new URL(scriptUrl),
    registration: { scope },
    skipWaiting,
    clients: { claim: clientsClaim },
    addEventListener(type: string, handler: (event: unknown) => void) {
      const list = listeners.get(type) ?? [];
      list.push(handler);
      listeners.set(type, list);
    },
  };

  const context = vm.createContext({
    self: selfObj,
    caches: cachesMock,
    fetch: fetchMock,
    Response,
    Request,
    Headers,
    URL,
    Set,
    Promise,
  });

  vm.runInContext(swSource, context, { filename: 'sw.js' });

  async function dispatchInstall() {
    const waitUntilPromises: Promise<unknown>[] = [];
    const event = {
      waitUntil(p: Promise<unknown>) {
        waitUntilPromises.push(p);
      },
    };
    for (const handler of listeners.get('install') ?? []) {
      handler(event);
    }
    await Promise.all(waitUntilPromises);
    return waitUntilPromises;
  }

  async function dispatchActivate() {
    const waitUntilPromises: Promise<unknown>[] = [];
    const event = {
      waitUntil(p: Promise<unknown>) {
        waitUntilPromises.push(p);
      },
    };
    for (const handler of listeners.get('activate') ?? []) {
      handler(event);
    }
    await Promise.all(waitUntilPromises);
    return waitUntilPromises;
  }

  function dispatchFetchRaw(
    inputUrl: string,
    init: { method?: string; mode?: RequestMode } = {},
  ) {
    const waitUntilPromises: Promise<unknown>[] = [];
    let respondedPromise: Promise<Response> | null = null;
    const baseReq = new Request(inputUrl, { method: init.method ?? 'GET' });
    const requestProxy = new Proxy(baseReq, {
      get(target, prop) {
        if (prop === 'mode' && init.mode) {
          return init.mode;
        }
        const val = Reflect.get(target, prop, target);
        return typeof val === 'function' ? val.bind(target) : val;
      },
    });

    const event = {
      request: requestProxy,
      waitUntil(p: Promise<unknown>) {
        waitUntilPromises.push(p);
      },
      respondWith(p: Promise<Response> | Response) {
        respondedPromise = Promise.resolve(p);
      },
    };

    for (const handler of listeners.get('fetch') ?? []) {
      handler(event);
    }

    return {
      intercepted: respondedPromise !== null,
      responsePromise: respondedPromise as Promise<Response> | null,
      waitUntilPromises,
    };
  }

  return {
    stores,
    skipWaiting,
    clientsClaim,
    addAllSpy,
    putSpy,
    deleteCacheSpy,
    fetchMock,
    dispatchInstall,
    dispatchActivate,
    dispatchFetchRaw,
  };
}

describe('PWA & Android Readiness (CODE-01 & R1)', () => {
  const rootDir = path.resolve(__dirname, '..');
  const manifestPath = path.join(rootDir, 'public', 'manifest.json');
  const indexPath = path.join(rootDir, 'index.html');
  const swPath = path.join(rootDir, 'public', 'sw.js');

  it('tệp manifest.json tồn tại và chứa đầy đủ trường W3C PWA', () => {
    expect(fs.existsSync(manifestPath)).toBe(true);
    const raw = fs.readFileSync(manifestPath, 'utf-8');
    const manifest = JSON.parse(raw);

    expect(manifest.name).toBe('Solar Master Chef - Bếp Trưởng Thông Minh');
    expect(manifest.short_name).toBe('Master Chef');
    expect(manifest.start_url).toBe('/');
    expect(manifest.display).toBe('standalone');
    expect(manifest.theme_color).toBe('#d97706');
    expect(Array.isArray(manifest.icons)).toBe(true);
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);

    const has192 = manifest.icons.some((i: { sizes: string }) => i.sizes === '192x192');
    const has512 = manifest.icons.some((i: { sizes: string }) => i.sizes === '512x512');
    expect(has192).toBe(true);
    expect(has512).toBe(true);
  });

  it('tệp index.html liên kết chính xác manifest và thẻ meta hỗ trợ mobile', () => {
    const html = fs.readFileSync(indexPath, 'utf-8');
    expect(html).toContain('<link rel="manifest" href="/manifest.json" />');
    expect(html).toContain('<meta name="theme-color" content="#d97706" />');
    expect(html).toContain('<meta name="viewport" content="width=device-width, initial-scale=1.0" />');
    expect(html).toContain('name="mobile-web-app-capable"');
  });

  it('các tệp icon SVG 192 và 512 tồn tại trong thư mục public', () => {
    const icon192 = path.join(rootDir, 'public', 'icon-192.svg');
    const icon512 = path.join(rootDir, 'public', 'icon-512.svg');
    expect(fs.existsSync(icon192)).toBe(true);
    expect(fs.existsSync(icon512)).toBe(true);
  });

  describe('R1-01: Deterministic Built App-Shell Asset Stamping', () => {
    let tempDist: string;

    beforeEach(async () => {
      tempDist = await fsp.mkdtemp(path.join(os.tmpdir(), 'smc-sw-stamp-'));
      await fsp.mkdir(path.join(tempDist, 'assets'), { recursive: true });
      await fsp.copyFile(swPath, path.join(tempDist, 'sw.js'));
      await fsp.copyFile(manifestPath, path.join(tempDist, 'manifest.json'));
      await fsp.copyFile(path.join(rootDir, 'public', 'icon-192.svg'), path.join(tempDist, 'icon-192.svg'));
      await fsp.copyFile(path.join(rootDir, 'public', 'icon-512.svg'), path.join(tempDist, 'icon-512.svg'));
    });

    afterEach(async () => {
      await fsp.rm(tempDist, { recursive: true, force: true });
    });

    it('đóng dấu chính xác các bundle JS/CSS hash thật vào dist/sw.js và tạo CACHE_VERSION tất định', async () => {
      await fsp.writeFile(
        path.join(tempDist, 'index.html'),
        `<!doctype html><html><head><link rel="stylesheet" href="/assets/index-BWa123.css"><script type="module" src="/assets/index-LBZ456.js"></script></head><body></body></html>`,
      );
      await fsp.writeFile(path.join(tempDist, 'assets', 'index-BWa123.css'), 'body{margin:0}');
      await fsp.writeFile(path.join(tempDist, 'assets', 'index-LBZ456.js'), 'console.log("app")');

      const firstRun = await stampServiceWorkerBuild(tempDist);
      expect(firstRun.cacheVersion).toMatch(/^smc-pwa-[a-f0-9]{12}$/);
      expect(firstRun.precacheRelativeUrls).toEqual([
        '',
        'index.html',
        'manifest.json',
        'icon-192.svg',
        'icon-512.svg',
        'assets/index-BWa123.css',
        'assets/index-LBZ456.js',
      ]);

      // Reset sw.js and re-stamp: identical inputs must produce identical CACHE_VERSION
      await fsp.copyFile(swPath, path.join(tempDist, 'sw.js'));
      const secondRun = await stampServiceWorkerBuild(tempDist);
      expect(secondRun.cacheVersion).toBe(firstRun.cacheVersion);

      // Modify JS bundle content: CACHE_VERSION must change so browsers detect SW update
      await fsp.copyFile(swPath, path.join(tempDist, 'sw.js'));
      await fsp.writeFile(path.join(tempDist, 'assets', 'index-LBZ456.js'), 'console.log("v2")');
      const thirdRun = await stampServiceWorkerBuild(tempDist);
      expect(thirdRun.cacheVersion).not.toBe(firstRun.cacheVersion);

      // Stamped dist/sw.js must pass sentinel & secret leakage checks
      const stampedSw = await fsp.readFile(path.join(tempDist, 'sw.js'), 'utf-8');
      for (const sentinel of forbiddenSentinels) {
        expect(stampedSw).not.toContain(sentinel);
      }
      for (const pattern of forbiddenPatterns) {
        expect(stampedSw).not.toMatch(pattern);
      }
    });

    it('chuẩn hóa đường dẫn bundle khi build dưới subpath /master-chef/ và thực thi precache đầy đủ', async () => {
      await fsp.writeFile(
        path.join(tempDist, 'index.html'),
        `<!doctype html><html><head><link rel="stylesheet" href="/master-chef/assets/index-SubCss1.css"><script type="module" src="/master-chef/assets/index-SubJs2.js"></script></head><body></body></html>`,
      );
      await fsp.writeFile(path.join(tempDist, 'assets', 'index-SubCss1.css'), 'body{}');
      await fsp.writeFile(path.join(tempDist, 'assets', 'index-SubJs2.js'), 'void 0;');

      const stamped = await stampServiceWorkerBuild(tempDist);
      expect(stamped.precacheRelativeUrls).toContain('assets/index-SubCss1.css');
      expect(stamped.precacheRelativeUrls).toContain('assets/index-SubJs2.js');

      const stampedCode = await fsp.readFile(path.join(tempDist, 'sw.js'), 'utf-8');
      const harness = createServiceWorkerHarness(stampedCode, {
        scope: 'https://chef.example/master-chef/',
      });
      await harness.dispatchInstall();

      expect(harness.addAllSpy).toHaveBeenCalledTimes(1);
      const [, cachedUrls] = harness.addAllSpy.mock.calls[0];
      expect(cachedUrls).toEqual([
        'https://chef.example/master-chef/',
        'https://chef.example/master-chef/index.html',
        'https://chef.example/master-chef/manifest.json',
        'https://chef.example/master-chef/icon-192.svg',
        'https://chef.example/master-chef/icon-512.svg',
        'https://chef.example/master-chef/assets/index-SubCss1.css',
        'https://chef.example/master-chef/assets/index-SubJs2.js',
      ]);
    });

    it('fail-closed khi thiếu bundle JS hoặc CSS trong dist/assets', async () => {
      await fsp.writeFile(path.join(tempDist, 'index.html'), '<!doctype html><html></html>');
      await expect(stampServiceWorkerBuild(tempDist)).rejects.toThrow(
        /expected both \.js and \.css bundles/,
      );
    });
  });

  describe('R1-02..R1-06: Service Worker Runtime Behavior (Root & Subpath, Fail-closed, Lifetime, Wording)', () => {
    const swCode = fs.readFileSync(swPath, 'utf-8');

    it('R1-06: không chứa câu chữ cam kết bền vững tuyệt đối và nêu rõ giới hạn bộ nhớ trình duyệt', () => {
      expect(swCode).not.toContain('vẫn được bảo toàn an toàn');
      expect(swCode).toContain('không chủ động xóa dữ liệu phiên');
      expect(swCode).toContain('quota');
      expect(swCode).toContain('chế độ ẩn danh');
      for (const sentinel of forbiddenSentinels) {
        expect(swCode).not.toContain(sentinel);
      }
      for (const pattern of forbiddenPatterns) {
        expect(swCode).not.toMatch(pattern);
      }
    });

    it('R1-02: hoạt động đúng ở cả root (/) lẫn non-root subpath (/master-chef/) và bỏ qua đường dẫn ngoài scope', async () => {
      // 1. Root scope
      const rootSw = createServiceWorkerHarness(swCode, { scope: 'https://chef.example/' });
      await rootSw.dispatchInstall();
      expect(rootSw.addAllSpy.mock.calls[0][1]).toContain('https://chef.example/index.html');

      // Offline navigation under root falls back to precached root index.html
      rootSw.fetchMock.mockRejectedValueOnce(new TypeError('Network offline'));
      const rootNav = rootSw.dispatchFetchRaw('https://chef.example/thuc-don', { mode: 'navigate' });
      expect(rootNav.intercepted).toBe(true);
      const rootNavRes = await rootNav.responsePromise!;
      expect(await rootNavRes.text()).toBe('precached:https://chef.example/index.html');

      // 2. Subpath scope (/master-chef/)
      const subSw = createServiceWorkerHarness(swCode, {
        scope: 'https://chef.example/master-chef/',
      });
      await subSw.dispatchInstall();
      expect(subSw.addAllSpy.mock.calls[0][1]).toContain(
        'https://chef.example/master-chef/index.html',
      );

      // Offline navigation inside /master-chef/ returns /master-chef/index.html
      subSw.fetchMock.mockRejectedValueOnce(new TypeError('Network offline'));
      const subNav = subSw.dispatchFetchRaw('https://chef.example/master-chef/mua-sam', {
        mode: 'navigate',
      });
      expect(subNav.intercepted).toBe(true);
      const subNavRes = await subNav.responsePromise!;
      expect(await subNavRes.text()).toBe('precached:https://chef.example/master-chef/index.html');

      // Out-of-scope request on same origin is NOT intercepted
      const outsideScope = subSw.dispatchFetchRaw('https://chef.example/other-app/assets/app.js');
      expect(outsideScope.intercepted).toBe(false);
    });

    it('R1-03: fail-closed — các GET ngoài allowlist (API, content, research, JSON lạ, query string, cross-origin) là network-only và không bao giờ vào cache', async () => {
      const harness = createServiceWorkerHarness(swCode, {
        scope: 'https://chef.example/master-chef/',
      });
      await harness.dispatchInstall();
      harness.putSpy.mockClear();

      const nonAllowlistedUrls = [
        'https://chef.example/api/v1/catalog',
        'https://chef.example/master-chef/api/v1/recipes',
        'https://chef.example/master-chef/content/publication-manifest.json',
        'https://chef.example/master-chef/research/batch-A.json',
        'https://chef.example/master-chef/docs/secret.md',
        'https://chef.example/master-chef/arbitrary-data.json',
        'https://chef.example/master-chef/assets/dump.json',
        'https://chef.example/master-chef/assets/index-abc.js?token=secret',
        'https://cdn.other-origin.example/master-chef/assets/index-abc.js',
      ];

      for (const targetUrl of nonAllowlistedUrls) {
        const result = harness.dispatchFetchRaw(targetUrl);
        expect(result.intercepted, `Expected ${targetUrl} not to be intercepted`).toBe(false);
      }

      // Even navigate to /api/* must NOT be intercepted as SPA HTML
      const apiNav = harness.dispatchFetchRaw('https://chef.example/master-chef/api/v1/health', {
        mode: 'navigate',
      });
      expect(apiNav.intercepted).toBe(false);

      // Navigate with sensitive share query (/mua-sam?share=...) must NOT write query URL into cache
      const shareNav = harness.dispatchFetchRaw(
        'https://chef.example/master-chef/mua-sam?share=eyJpZCI6MX0',
        { mode: 'navigate' },
      );
      expect(shareNav.intercepted).toBe(true);
      await shareNav.responsePromise;
      await Promise.all(shareNav.waitUntilPromises);

      expect(harness.putSpy).not.toHaveBeenCalled();
      expect(harness.stores.has('smc-pwa-dev-runtime')).toBe(false);
    });

    it('R1-04: thao tác ghi runtime cache cho tài nguyên allowlist được ràng buộc vào vòng đời sự kiện qua event.waitUntil', async () => {
      let releaseCachePut!: () => void;
      const putDelayGate = new Promise<void>((resolve) => {
        releaseCachePut = resolve;
      });

      const harness = createServiceWorkerHarness(swCode, {
        scope: 'https://chef.example/',
        cacheOptions: { putDelayGate },
      });
      await harness.dispatchInstall();

      const assetFetch = harness.dispatchFetchRaw('https://chef.example/assets/chunk-99aabb.js');
      expect(assetFetch.intercepted).toBe(true);

      // Wait a microtask tick so fetch() resolves and cache.put() starts
      await new Promise((r) => setTimeout(r, 15));

      expect(harness.putSpy).toHaveBeenCalledWith(
        'smc-pwa-dev-runtime',
        'https://chef.example/assets/chunk-99aabb.js',
      );
      expect(assetFetch.waitUntilPromises.length).toBeGreaterThanOrEqual(1);

      let settled = false;
      void Promise.all(assetFetch.waitUntilPromises).then(() => {
        settled = true;
      });
      await Promise.resolve();
      expect(settled).toBe(false);

      // Release cache.put -> both event.waitUntil and response complete cleanly
      releaseCachePut();
      await Promise.all(assetFetch.waitUntilPromises);
      expect(settled).toBe(true);

      const response = await assetFetch.responsePromise!;
      expect(await response.text()).toBe('network:https://chef.example/assets/chunk-99aabb.js');

      // Second request serves from runtime cache without hitting network again
      harness.fetchMock.mockClear();
      const cachedFetch = harness.dispatchFetchRaw('https://chef.example/assets/chunk-99aabb.js');
      const cachedRes = await cachedFetch.responsePromise!;
      expect(await cachedRes.text()).toBe('network:https://chef.example/assets/chunk-99aabb.js');
      expect(harness.fetchMock).not.toHaveBeenCalled();
    });

    it('R1-05: lỗi precache tài nguyên bắt buộc làm fail install và tuyệt đối không gọi skipWaiting()', async () => {
      const harness = createServiceWorkerHarness(swCode, {
        scope: 'https://chef.example/',
        cacheOptions: { failAddAll: true },
      });

      await expect(harness.dispatchInstall()).rejects.toThrow(
        /Failed to fetch required app-shell bundle/,
      );
      expect(harness.skipWaiting).not.toHaveBeenCalled();
    });

    it('activate xóa sạch các cache smc-pwa-* phiên bản cũ và giữ lại cache hiện hành', async () => {
      const harness = createServiceWorkerHarness(swCode, { scope: 'https://chef.example/' });
      harness.stores.set('smc-pwa-oldv0-shell', new Map());
      harness.stores.set('smc-pwa-oldv0-runtime', new Map());
      harness.stores.set('unrelated-cache', new Map());

      await harness.dispatchInstall();
      await harness.dispatchActivate();

      expect(harness.deleteCacheSpy).toHaveBeenCalledWith('smc-pwa-oldv0-shell');
      expect(harness.deleteCacheSpy).toHaveBeenCalledWith('smc-pwa-oldv0-runtime');
      expect(harness.stores.has('unrelated-cache')).toBe(true);
      expect(harness.stores.has('smc-pwa-dev-shell')).toBe(true);
      expect(harness.clientsClaim).toHaveBeenCalledTimes(1);
    });
  });

  describe('Service Worker Client Registration, Base Paths & No-Reload-Loop Lifecycle', () => {
    const originalNavigator = globalThis.navigator;

    beforeEach(() => {
      vi.restoreAllMocks();
    });

    afterEach(() => {
      Object.defineProperty(globalThis, 'navigator', {
        value: originalNavigator,
        configurable: true,
        writable: true,
      });
    });

    it('R1-02: chuẩn hóa chính xác đường dẫn root (/) và subpath (/master-chef/)', () => {
      expect(normalizeBasePath('/')).toBe('/');
      expect(normalizeBasePath('')).toBe('/');
      expect(normalizeBasePath('/master-chef')).toBe('/master-chef/');
      expect(normalizeBasePath('/master-chef/')).toBe('/master-chef/');
      expect(normalizeBasePath('master-chef')).toBe('/master-chef/');

      expect(resolveServiceWorkerPaths({ baseUrl: '/' })).toEqual({
        swUrl: '/sw.js',
        scope: '/',
      });
      expect(resolveServiceWorkerPaths({ baseUrl: '/master-chef/' })).toEqual({
        swUrl: '/master-chef/sw.js',
        scope: '/master-chef/',
      });
      expect(resolveServiceWorkerPaths({ baseUrl: '/master-chef' })).toEqual({
        swUrl: '/master-chef/sw.js',
        scope: '/master-chef/',
      });
    });

    it('đăng ký với đúng swUrl và scope theo root hoặc subpath mà không gây reload loop', async () => {
      const handlers: { onStateChange?: () => void; onUpdateFound?: () => void } = {};

      const mockInstallingWorker = {
        state: 'installing',
        addEventListener: vi.fn((event: string, cb: () => void) => {
          if (event === 'statechange') handlers.onStateChange = cb;
        }),
      };

      const mockRegistration = {
        scope: 'https://chef.example/master-chef/',
        installing: mockInstallingWorker,
        waiting: null,
        active: null,
        addEventListener: vi.fn((event: string, cb: () => void) => {
          if (event === 'updatefound') handlers.onUpdateFound = cb;
        }),
        unregister: vi.fn().mockResolvedValue(true),
      };

      const registerMock = vi.fn().mockResolvedValue(mockRegistration);
      const onSuccess = vi.fn();
      const onUpdate = vi.fn();

      Object.defineProperty(globalThis, 'navigator', {
        value: {
          serviceWorker: {
            register: registerMock,
            getRegistration: vi.fn().mockResolvedValue(mockRegistration),
            controller: null,
          },
        },
        configurable: true,
        writable: true,
      });

      const reg = await registerServiceWorker({
        enabled: true,
        baseUrl: '/master-chef/',
        onSuccess,
        onUpdate,
      });

      expect(reg).toBe(mockRegistration);
      expect(registerMock).toHaveBeenCalledWith('/master-chef/sw.js', {
        scope: '/master-chef/',
      });

      handlers.onUpdateFound?.();
      mockInstallingWorker.state = 'installed';
      handlers.onStateChange?.();

      expect(onSuccess).toHaveBeenCalledWith(mockRegistration);
      expect(onUpdate).not.toHaveBeenCalled();
    });

    it('gọi onUpdate khi có controller cũ đang hoạt động (cập nhật phiên bản mới không tự động reload)', async () => {
      const mockInstallingWorker = {
        state: 'installed',
        addEventListener: vi.fn((event: string, cb: () => void) => {
          if (event === 'statechange') cb();
        }),
      };

      const mockRegistration = {
        scope: '/',
        installing: mockInstallingWorker,
        waiting: null,
        active: { state: 'activated' },
        addEventListener: vi.fn((event: string, cb: () => void) => {
          if (event === 'updatefound') cb();
        }),
      };

      const onUpdateMock = vi.fn();
      const onSuccessMock = vi.fn();

      Object.defineProperty(globalThis, 'navigator', {
        value: {
          serviceWorker: {
            register: vi.fn().mockResolvedValue(mockRegistration),
            getRegistration: vi.fn().mockResolvedValue(mockRegistration),
            controller: { state: 'activated' },
          },
        },
        configurable: true,
        writable: true,
      });

      await registerServiceWorker({
        enabled: true,
        onUpdate: onUpdateMock,
        onSuccess: onSuccessMock,
      });

      expect(onUpdateMock).toHaveBeenCalledWith(mockRegistration);
      expect(onSuccessMock).not.toHaveBeenCalled();
    });

    it('R1-05: khi install thất bại (state chuyển sang redundant), gọi onError và tuyệt đối không báo onSuccess / offlineReady', async () => {
      const handlers: { onStateChange?: () => void; onUpdateFound?: () => void } = {};

      const mockInstallingWorker = {
        state: 'installing',
        addEventListener: vi.fn((event: string, cb: () => void) => {
          if (event === 'statechange') handlers.onStateChange = cb;
        }),
      };

      const mockRegistration = {
        scope: '/master-chef/',
        installing: mockInstallingWorker,
        waiting: null,
        active: null,
        addEventListener: vi.fn((event: string, cb: () => void) => {
          if (event === 'updatefound') handlers.onUpdateFound = cb;
        }),
      };

      const onSuccess = vi.fn();
      const onUpdate = vi.fn();
      const onError = vi.fn();

      Object.defineProperty(globalThis, 'navigator', {
        value: {
          serviceWorker: {
            register: vi.fn().mockResolvedValue(mockRegistration),
            getRegistration: vi.fn().mockResolvedValue({
              ...mockRegistration,
              installing: null,
              active: null,
            }),
            controller: null,
          },
        },
        configurable: true,
        writable: true,
      });

      await registerServiceWorker({
        enabled: true,
        baseUrl: '/master-chef/',
        onSuccess,
        onUpdate,
        onError,
      });

      handlers.onUpdateFound?.();
      mockInstallingWorker.state = 'redundant';
      handlers.onStateChange?.();

      expect(onSuccess).not.toHaveBeenCalled();
      expect(onUpdate).not.toHaveBeenCalled();
      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError.mock.calls[0][0].message).toContain('state=redundant');

      const status = await getServiceWorkerStatus('/master-chef/');
      expect(status.offlineReady).toBe(false);
      expect(status.active).toBe(false);
    });

    it('xử lý lỗi đăng ký an toàn và gọi onError mà không ném ngoại lệ', async () => {
      const registerMock = vi.fn().mockRejectedValue(new Error('SecurityError: Insecure context'));
      const onErrorMock = vi.fn();

      Object.defineProperty(globalThis, 'navigator', {
        value: {
          serviceWorker: {
            register: registerMock,
            getRegistration: vi.fn().mockResolvedValue(undefined),
          },
        },
        configurable: true,
        writable: true,
      });

      const reg = await registerServiceWorker({
        enabled: true,
        onError: onErrorMock,
      });

      expect(reg).toBeNull();
      expect(onErrorMock).toHaveBeenCalled();
      expect(onErrorMock.mock.calls[0][0].message).toContain('SecurityError');
    });

    it('hỗ trợ unregisterServiceWorker và getServiceWorkerStatus theo subpath scope', async () => {
      const unregisterMock = vi.fn().mockResolvedValue(true);
      const getRegistrationMock = vi.fn().mockResolvedValue({
        scope: '/master-chef/',
        active: { state: 'activated' },
        installing: null,
        waiting: null,
        unregister: unregisterMock,
      });

      Object.defineProperty(globalThis, 'navigator', {
        value: {
          serviceWorker: {
            getRegistration: getRegistrationMock,
          },
        },
        configurable: true,
        writable: true,
      });

      const status = await getServiceWorkerStatus('/master-chef/');
      expect(getRegistrationMock).toHaveBeenCalledWith('/master-chef/');
      expect(status).toEqual({
        supported: true,
        registered: true,
        scope: '/master-chef/',
        active: true,
        installing: false,
        waiting: false,
        offlineReady: true,
      });

      const unregistered = await unregisterServiceWorker('/master-chef/');
      expect(unregistered).toBe(true);
      expect(unregisterMock).toHaveBeenCalled();
    });
  });

  describe('Offline Session Repository Behavior & Storage Constraint Honesty', () => {
    class MockOfflineIndexedDb {
      stored: unknown = undefined;
      exists = false;

      factory(): IDBFactory {
        // eslint-disable-next-line @typescript-eslint/no-this-alias
        const self = this;
        return {
          open() {
            const request = {
              result: undefined as unknown,
              error: null as DOMException | null,
              onupgradeneeded: null as (() => void) | null,
              onsuccess: null as (() => void) | null,
              onerror: null as (() => void) | null,
            };
            queueMicrotask(() => {
              const db = {
                objectStoreNames: { contains: () => self.exists },
                createObjectStore: () => {
                  self.exists = true;
                },
                close: () => undefined,
                transaction() {
                  let staged: unknown = undefined;
                  let hasStage = false;
                  const tx = {
                    error: null as DOMException | null,
                    oncomplete: null as (() => void) | null,
                    onabort: null as (() => void) | null,
                    onerror: null as (() => void) | null,
                    abort() {},
                    objectStore() {
                      return {
                        get() {
                          const response = {
                            result: undefined as unknown,
                            error: null,
                            onsuccess: null as (() => void) | null,
                            onerror: null,
                          };
                          queueMicrotask(() => {
                            response.result = self.stored ? structuredClone(self.stored) : undefined;
                            response.onsuccess?.();
                            queueMicrotask(() => tx.oncomplete?.());
                          });
                          return response;
                        },
                        put(value: unknown) {
                          const response = {
                            result: undefined as unknown,
                            error: null,
                            onsuccess: null as (() => void) | null,
                            onerror: null,
                          };
                          queueMicrotask(() => {
                            staged = structuredClone(value);
                            hasStage = true;
                            response.onsuccess?.();
                            queueMicrotask(() => {
                              if (hasStage) self.stored = staged;
                              tx.oncomplete?.();
                            });
                          });
                          return response;
                        },
                      };
                    },
                  };
                  return tx;
                },
              };
              request.result = db;
              request.onupgradeneeded?.();
              request.onsuccess?.();
            });
            return request as unknown as IDBOpenDBRequest;
          },
        } as unknown as IDBFactory;
      }
    }

    it('không tự ý xóa dữ liệu phiên IndexedDB khi thiết bị ở trạng thái offline', async () => {
      Object.defineProperty(globalThis.navigator, 'onLine', {
        value: false,
        configurable: true,
      });

      const mockDb = new MockOfflineIndexedDb();
      const repo = createSessionRepository({
        indexedDb: mockDb.factory(),
        now: () => new Date('2026-09-28T10:00:00.000Z'),
      });

      const draft: SessionDraft = {
        catalogRevision: 'catalog-v1',
        selections: [
          {
            schemaVersion: 1,
            selectionId: 'sel-1',
            recipeId: 'recipe-trung-chien',
            servings: 2,
          },
        ],
        inventorySnapshot: [
          {
            schemaVersion: 1,
            id: 'lot-1',
            ingredientId: 'egg-chicken-raw',
            stock: { kind: 'known', quantity: { value: 6, unit: 'piece' } },
            form: 'fresh',
            safetyStatus: 'safe',
          },
        ],
      };

      const saveResult = await repo.save(draft);
      expect(saveResult.ok).toBe(true);

      const loadResult = await repo.load('catalog-v1');
      expect(loadResult.ok).toBe(true);
      if (loadResult.ok && loadResult.value.session) {
        expect(loadResult.value.needsReevaluation).toBe(false);
        expect(loadResult.value.session.revision).toBe(1);
        expect(loadResult.value.session.selections).toHaveLength(1);
        expect(loadResult.value.session.selections[0].recipeId).toBe('recipe-trung-chien');
      }
    });
  });
});
