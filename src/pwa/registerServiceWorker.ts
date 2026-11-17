/**
 * Solar Master Chef — Service Worker Registration & Lifecycle Management
 * Implements CODE-01 & CODE-01 R1 (base/subpath aware, fail-closed install reporting, no reload loops).
 */

export interface ServiceWorkerConfig {
  /**
   * Explicitly enable or disable SW registration.
   * If omitted, defaults to `import.meta.env.PROD`.
   */
  enabled?: boolean;
  /**
   * Base path of the deployed application (e.g. '/' or '/master-chef/').
   * Defaults to `import.meta.env.BASE_URL`.
   */
  baseUrl?: string;
  /**
   * Explicit scope override. When omitted, derived from `baseUrl`.
   */
  scope?: string;
  /**
   * Explicit service worker script URL override. When omitted, derived as `${scope}sw.js`.
   */
  swUrl?: string;
  /**
   * Callback invoked when a new service worker finishes installing while a previous controller exists.
   */
  onUpdate?: (registration: ServiceWorkerRegistration) => void;
  /**
   * Callback invoked only after initial installation succeeds (`state === 'installed'`).
   * Note: browser-local caches and IndexedDB remain subject to quota/eviction/private-mode limits.
   */
  onSuccess?: (registration: ServiceWorkerRegistration) => void;
  /**
   * Callback invoked when registration or installation fails (including `state === 'redundant'`).
   */
  onError?: (error: Error) => void;
}

export interface ServiceWorkerStatus {
  supported: boolean;
  registered: boolean;
  scope: string | null;
  active: boolean;
  installing: boolean;
  waiting: boolean;
  offlineReady: boolean;
}

/**
 * Normalizes a Vite `BASE_URL` or custom subpath to always start and end with `/`.
 * Examples:
 * - `""` or `"/"` -> `"/"`
 * - `"/master-chef"` or `"/master-chef/"` or `"master-chef"` -> `"/master-chef/"`
 * - `"./"` -> current window directory pathname or `"/"`
 */
export function normalizeBasePath(rawBase?: string): string {
  const envBase =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? String(import.meta.env.BASE_URL)
      : '/';
  const candidate = (rawBase ?? envBase).trim();

  if (!candidate || candidate === '/') {
    return '/';
  }

  if (candidate === '.' || candidate === './') {
    if (typeof window !== 'undefined' && window.location?.pathname) {
      const pathname = window.location.pathname;
      const lastSlash = pathname.lastIndexOf('/');
      const dir = lastSlash >= 0 ? pathname.slice(0, lastSlash + 1) : '/';
      return dir.startsWith('/') ? dir : `/${dir}`;
    }
    return '/';
  }

  // If a full URL was supplied, extract its pathname
  if (/^https?:\/\//i.test(candidate)) {
    try {
      const parsed = new URL(candidate);
      return normalizeBasePath(parsed.pathname);
    } catch {
      return '/';
    }
  }

  let normalized = candidate.startsWith('/') ? candidate : `/${candidate}`;
  normalized = normalized.replace(/\/{2,}/g, '/');
  if (!normalized.endsWith('/')) {
    normalized += '/';
  }
  return normalized;
}

/**
 * Resolves base-aware `swUrl` and `scope` for root (`/`) and subpath (`/master-chef/`) deployments.
 */
export function resolveServiceWorkerPaths(
  config: Pick<ServiceWorkerConfig, 'baseUrl' | 'scope' | 'swUrl'> = {},
): { swUrl: string; scope: string } {
  const basePath = normalizeBasePath(config.baseUrl);
  const scope = config.scope ? normalizeBasePath(config.scope) : basePath;
  const swUrl = config.swUrl ? config.swUrl.trim() : `${scope}sw.js`;
  return { swUrl, scope };
}

/**
 * Registers the Solar Master Chef Service Worker safely.
 * Only runs in environments supporting `navigator.serviceWorker`.
 * Avoids reload loops by never invoking `window.location.reload()` automatically.
 */
export async function registerServiceWorker(
  config: ServiceWorkerConfig = {},
): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  const isProd =
    typeof import.meta !== 'undefined' && import.meta.env ? Boolean(import.meta.env.PROD) : false;
  const shouldEnable = config.enabled ?? isProd;
  if (!shouldEnable) {
    return null;
  }

  const { swUrl, scope } = resolveServiceWorkerPaths(config);

  try {
    const registration = await navigator.serviceWorker.register(swUrl, { scope });

    registration.addEventListener('updatefound', () => {
      const installingWorker = registration.installing;
      if (!installingWorker) return;

      installingWorker.addEventListener('statechange', () => {
        if (installingWorker.state === 'installed') {
          if (navigator.serviceWorker.controller) {
            config.onUpdate?.(registration);
          } else {
            config.onSuccess?.(registration);
          }
        } else if (installingWorker.state === 'redundant') {
          // R1-05: Required precache failure aborts install and transitions worker to redundant
          const installErr = new Error(
            'Service Worker installation aborted (required app-shell precache failed; state=redundant).',
          );
          config.onError?.(installErr);
        }
      });
    });

    return registration;
  } catch (err: unknown) {
    const error = err instanceof Error ? err : new Error(String(err));
    config.onError?.(error);
    console.warn('[PWA] Service Worker registration failed:', error.message);
    return null;
  }
}

/**
 * Unregisters active service worker registration for the resolved scope.
 */
export async function unregisterServiceWorker(baseUrl?: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return false;
  }

  const { scope } = resolveServiceWorkerPaths({ baseUrl });

  try {
    const registration = await navigator.serviceWorker.getRegistration(scope);
    if (registration) {
      return await registration.unregister();
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Returns current status of Service Worker support and registration.
 */
export async function getServiceWorkerStatus(baseUrl?: string): Promise<ServiceWorkerStatus> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return {
      supported: false,
      registered: false,
      scope: null,
      active: false,
      installing: false,
      waiting: false,
      offlineReady: false,
    };
  }

  const { scope } = resolveServiceWorkerPaths({ baseUrl });

  try {
    const registration = await navigator.serviceWorker.getRegistration(scope);
    if (!registration) {
      return {
        supported: true,
        registered: false,
        scope: null,
        active: false,
        installing: false,
        waiting: false,
        offlineReady: false,
      };
    }

    const activeState = registration.active?.state;
    const isActive = Boolean(registration.active);
    const offlineReady = isActive && (!activeState || activeState === 'activated');

    return {
      supported: true,
      registered: true,
      scope: registration.scope,
      active: isActive,
      installing: Boolean(registration.installing),
      waiting: Boolean(registration.waiting),
      offlineReady,
    };
  } catch {
    return {
      supported: true,
      registered: false,
      scope: null,
      active: false,
      installing: false,
      waiting: false,
      offlineReady: false,
    };
  }
}
