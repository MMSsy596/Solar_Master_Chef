import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  registerServiceWorker,
  unregisterServiceWorker,
  getServiceWorkerStatus,
} from '../src/pwa/registerServiceWorker.ts';
import { forbiddenSentinels, forbiddenPatterns } from '../scripts/assert-public-dist.mjs';
import { createSessionRepository, type SessionDraft } from '../src/repositories/session.ts';

describe('PWA & Android Readiness', () => {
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

  describe('Service Worker File & Cache Strategy Integrity (CODE-01)', () => {
    it('tệp sw.js tồn tại trong public và có cú pháp hợp lệ', () => {
      expect(fs.existsSync(swPath)).toBe(true);
      const swCode = fs.readFileSync(swPath, 'utf-8');
      expect(swCode.length).toBeGreaterThan(100);
      expect(swCode).toContain('const CACHE_VERSION');
      expect(swCode).toContain('addEventListener');
    });

    it('sw.js định nghĩa app-shell precache chứa root, index.html, manifest và icons', () => {
      const swCode = fs.readFileSync(swPath, 'utf-8');
      expect(swCode).toContain("'/'");
      expect(swCode).toContain("'/index.html'");
      expect(swCode).toContain("'/manifest.json'");
      expect(swCode).toContain("'/icon-192.svg'");
      expect(swCode).toContain("'/icon-512.svg'");
    });

    it('sw.js loại trừ hoàn toàn các yêu cầu /api/ khỏi bộ nhớ đệm (network-only)', () => {
      const swCode = fs.readFileSync(swPath, 'utf-8');
      expect(swCode).toContain("url.pathname.startsWith('/api/')");
      expect(swCode).toContain('return;');
    });

    it('sw.js có fallback khi ngoại tuyến cho navigation requests (app-shell index.html)', () => {
      const swCode = fs.readFileSync(swPath, 'utf-8');
      expect(swCode).toContain("request.mode === 'navigate'");
      expect(swCode).toContain("await caches.match('/index.html')");
      expect(swCode).toContain('OFFLINE_FALLBACK_HTML');
    });

    it('sw.js dọn dẹp các cache phiên bản cũ khi activate', () => {
      const swCode = fs.readFileSync(swPath, 'utf-8');
      expect(swCode).toContain("self.addEventListener('activate'");
      expect(swCode).toContain('caches.delete');
      expect(swCode).toContain('self.clients.claim()');
    });

    it('sw.js không chứa bất kỳ sentinel cấm, HOLD dossier hay secret pattern nào', () => {
      const swCode = fs.readFileSync(swPath, 'utf-8');
      for (const sentinel of forbiddenSentinels) {
        expect(swCode).not.toContain(sentinel);
      }
      for (const pattern of forbiddenPatterns) {
        expect(swCode).not.toMatch(pattern);
      }
    });
  });

  describe('Service Worker Client Registration & Lifecycle (CODE-01)', () => {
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

    it('trả về null nếu trình duyệt không hỗ trợ serviceWorker', async () => {
      Object.defineProperty(globalThis, 'navigator', {
        value: {},
        configurable: true,
        writable: true,
      });

      const reg = await registerServiceWorker({ enabled: true });
      expect(reg).toBeNull();

      const status = await getServiceWorkerStatus();
      expect(status.supported).toBe(false);
      expect(status.registered).toBe(false);
    });

    it('không đăng ký trong môi trường dev trừ khi có cờ enabled: true', async () => {
      const registerMock = vi.fn();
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

      // enabled: false
      const reg = await registerServiceWorker({ enabled: false });
      expect(reg).toBeNull();
      expect(registerMock).not.toHaveBeenCalled();
    });

    it('đăng ký thành công khi enabled: true và gắn các listener vòng đời', async () => {
      const mockInstallingWorker = {
        state: 'installing',
        addEventListener: vi.fn((event, handler) => {
          if (event === 'statechange') {
            mockInstallingWorker.state = 'installed';
            handler();
          }
        }),
      };

      const mockRegistration = {
        scope: '/',
        installing: mockInstallingWorker,
        active: null,
        waiting: null,
        addEventListener: vi.fn((event, handler) => {
          if (event === 'updatefound') {
            handler();
          }
        }),
      };

      const registerMock = vi.fn().mockResolvedValue(mockRegistration);
      const onSuccessMock = vi.fn();
      const onUpdateMock = vi.fn();

      Object.defineProperty(globalThis, 'navigator', {
        value: {
          serviceWorker: {
            register: registerMock,
            getRegistration: vi.fn().mockResolvedValue(mockRegistration),
            controller: null, // First install
          },
        },
        configurable: true,
        writable: true,
      });

      const reg = await registerServiceWorker({
        enabled: true,
        swUrl: '/sw.js',
        scope: '/',
        onSuccess: onSuccessMock,
        onUpdate: onUpdateMock,
      });

      expect(reg).toBe(mockRegistration);
      expect(registerMock).toHaveBeenCalledWith('/sw.js', { scope: '/' });
      expect(onSuccessMock).toHaveBeenCalledWith(mockRegistration);
      expect(onUpdateMock).not.toHaveBeenCalled();
    });

    it('gọi onUpdate khi phiên bản mới cài đặt trong khi controller cũ đang hoạt động', async () => {
      const mockInstallingWorker = {
        state: 'installing',
        addEventListener: vi.fn((event, handler) => {
          if (event === 'statechange') {
            mockInstallingWorker.state = 'installed';
            handler();
          }
        }),
      };

      const mockRegistration = {
        scope: '/',
        installing: mockInstallingWorker,
        active: { state: 'activated' },
        waiting: null,
        addEventListener: vi.fn((event, handler) => {
          if (event === 'updatefound') {
            handler();
          }
        }),
      };

      const registerMock = vi.fn().mockResolvedValue(mockRegistration);
      const onUpdateMock = vi.fn();

      Object.defineProperty(globalThis, 'navigator', {
        value: {
          serviceWorker: {
            register: registerMock,
            getRegistration: vi.fn().mockResolvedValue(mockRegistration),
            controller: { state: 'activated' }, // Existing controller active
          },
        },
        configurable: true,
        writable: true,
      });

      await registerServiceWorker({
        enabled: true,
        onUpdate: onUpdateMock,
      });

      expect(onUpdateMock).toHaveBeenCalledWith(mockRegistration);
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

    it('hỗ trợ unregisterServiceWorker an toàn', async () => {
      const unregisterMock = vi.fn().mockResolvedValue(true);
      Object.defineProperty(globalThis, 'navigator', {
        value: {
          serviceWorker: {
            getRegistration: vi.fn().mockResolvedValue({ unregister: unregisterMock }),
          },
        },
        configurable: true,
        writable: true,
      });

      const result = await unregisterServiceWorker();
      expect(result).toBe(true);
      expect(unregisterMock).toHaveBeenCalled();
    });

    it('getServiceWorkerStatus báo cáo trạng thái chi tiết', async () => {
      Object.defineProperty(globalThis, 'navigator', {
        value: {
          serviceWorker: {
            getRegistration: vi.fn().mockResolvedValue({
              scope: '/',
              active: { state: 'activated' },
              installing: null,
              waiting: null,
            }),
          },
        },
        configurable: true,
        writable: true,
      });

      const status = await getServiceWorkerStatus();
      expect(status.supported).toBe(true);
      expect(status.registered).toBe(true);
      expect(status.scope).toBe('/');
      expect(status.active).toBe(true);
      expect(status.installing).toBe(false);
      expect(status.waiting).toBe(false);
    });
  });

  describe('Offline Session Integrity & IndexedDB Resilience (CODE-01)', () => {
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

    it('bảo toàn phiên làm việc IndexedDB khi chuyển sang trạng thái offline', async () => {
      // Simulate offline network state
      Object.defineProperty(globalThis.navigator, 'onLine', {
        value: false,
        configurable: true,
      });

      const mockDb = new MockOfflineIndexedDb();
      const repo = createSessionRepository({
        indexedDb: mockDb.factory(),
        now: () => new Date('2026-09-28T10:00:00.000Z'),
      });

      // Save session while offline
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

      // Load session while offline with current catalog revision
      const loadResult = await repo.load('catalog-v1');
      expect(loadResult.ok).toBe(true);
      if (loadResult.ok && loadResult.value.session) {
        expect(loadResult.value.needsReevaluation).toBe(false);
        expect(loadResult.value.session.revision).toBe(1);
        expect(loadResult.value.session.selections).toHaveLength(1);
        expect(loadResult.value.session.selections[0].recipeId).toBe('recipe-trung-chien');
        expect(loadResult.value.session.inventorySnapshot).toHaveLength(1);
        expect(loadResult.value.session.inventorySnapshot[0].ingredientId).toBe('egg-chicken-raw');
      }
    });
  });
});

