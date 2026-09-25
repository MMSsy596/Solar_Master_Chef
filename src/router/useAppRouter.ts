import { useCallback, useEffect, useState } from 'react';
import { resolveAppRoute, routeHref, type AppRoute } from './routeContract';

const currentRoute = (): AppRoute => resolveAppRoute({
  pathname: window.location.pathname,
  search: window.location.search,
  hash: window.location.hash,
});

export interface NavigateOptions {
  replace?: boolean;
}

export function useAppRouter() {
  const [route, setRoute] = useState<AppRoute>(() => currentRoute());

  const refresh = useCallback(() => {
    setRoute(currentRoute());
  }, []);

  useEffect(() => {
    window.addEventListener('popstate', refresh);
    window.addEventListener('hashchange', refresh);
    return () => {
      window.removeEventListener('popstate', refresh);
      window.removeEventListener('hashchange', refresh);
    };
  }, [refresh]);

  const navigate = useCallback((path: string, options: NavigateOptions = {}) => {
    const liveRoute = currentRoute();
    const href = routeHref(path, liveRoute.mode);

    if (liveRoute.mode === 'hash') {
      const base = `${window.location.pathname}${window.location.search}`;
      const nextUrl = `${base}${href}`;
      if (options.replace) window.history.replaceState(null, '', nextUrl);
      else window.history.pushState(null, '', nextUrl);
    } else {
      if (options.replace) window.history.replaceState(null, '', href);
      else window.history.pushState(null, '', href);
    }

    refresh();
  }, [refresh]);

  return { route, navigate };
}
