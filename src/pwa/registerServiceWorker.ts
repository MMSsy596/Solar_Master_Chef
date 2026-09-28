/**
 * Solar Master Chef — Service Worker Registration & Lifecycle Management
 * Adheres to CODE-01 PWA / offline closure requirements.
 */

export interface ServiceWorkerConfig {
  /**
   * Explicitly enable or disable SW registration.
   * If omitted, defaults to `import.meta.env.PROD`.
   */
  enabled?: boolean;
  /**
   * Scope for service worker registration. Defaults to '/'.
   */
  scope?: string;
  /**
   * Path to the service worker file. Defaults to '/sw.js'.
   */
  swUrl?: string;
  /**
   * Callback invoked when a new service worker is installed and ready to take over.
   */
  onUpdate?: (registration: ServiceWorkerRegistration) => void;
  /**
   * Callback invoked when the service worker is successfully installed and caching assets.
   */
  onSuccess?: (registration: ServiceWorkerRegistration) => void;
  /**
   * Callback invoked when registration encounters an error.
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
}

/**
 * Registers the Solar Master Chef Service Worker safely.
 * Only runs in environments supporting navigator.serviceWorker.
 * Avoids reload loops by not forcing window.location.reload() automatically.
 */
export async function registerServiceWorker(
  config: ServiceWorkerConfig = {},
): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  // Enable by default in production, or when explicitly requested (e.g. for testing)
  const isProd = typeof import.meta !== 'undefined' && import.meta.env ? !!import.meta.env.PROD : false;
  const shouldEnable = config.enabled ?? isProd;
  if (!shouldEnable) {
    return null;
  }

  const swUrl = config.swUrl || '/sw.js';
  const scope = config.scope || '/';

  try {
    const registration = await navigator.serviceWorker.register(swUrl, { scope });

    // Track update lifecycle without causing automatic reload loops
    registration.addEventListener('updatefound', () => {
      const installingWorker = registration.installing;
      if (!installingWorker) return;

      installingWorker.addEventListener('statechange', () => {
        if (installingWorker.state === 'installed') {
          if (navigator.serviceWorker.controller) {
            // New version installed while old version is still controlling clients
            config.onUpdate?.(registration);
          } else {
            // First install: content is cached for offline use
            config.onSuccess?.(registration);
          }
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
 * Unregisters any active service worker registrations on this origin.
 */
export async function unregisterServiceWorker(): Promise<boolean> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.getRegistration();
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
export async function getServiceWorkerStatus(): Promise<ServiceWorkerStatus> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return {
      supported: false,
      registered: false,
      scope: null,
      active: false,
      installing: false,
      waiting: false,
    };
  }

  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) {
      return {
        supported: true,
        registered: false,
        scope: null,
        active: false,
        installing: false,
        waiting: false,
      };
    }

    return {
      supported: true,
      registered: true,
      scope: registration.scope,
      active: !!registration.active,
      installing: !!registration.installing,
      waiting: !!registration.waiting,
    };
  } catch {
    return {
      supported: true,
      registered: false,
      scope: null,
      active: false,
      installing: false,
      waiting: false,
    };
  }
}
