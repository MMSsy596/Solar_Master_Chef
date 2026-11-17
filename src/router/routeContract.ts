export type AppRouteId =
  | 'home'
  | 'menu'
  | 'recommend'
  | 'checklist'
  | 'wiki'
  | 'wiki-detail'
  | 'research'
  | 'editorial'
  | 'not-found';

export type RouterMode = 'path' | 'hash';

export interface LocationLike {
  pathname: string;
  search: string;
  hash: string;
}

export interface AppRoute {
  id: AppRouteId;
  mode: RouterMode;
  requestedPath: string;
  canonicalPath: string;
  search: string;
  params: Readonly<Record<string, string>>;
  shareCode: string | null;
}

export const APP_PATHS = {
  home: '/',
  menu: '/menu',
  recommend: '/goi-y',
  checklist: '/mua-sam',
  wiki: '/tu-dien',
  research: '/nghien-cuu',
  editorial: '/quan-tri',
} as const;

const stripTrailingSlash = (value: string): string =>
  value.length > 1 && value.endsWith('/') ? value.replace(/\/+$/, '') : value;

const safeDecodeSegment = (value: string): string | null => {
  try {
    const decoded = decodeURIComponent(value);
    if (!decoded || decoded.includes('/') || decoded.includes('\\') || decoded.includes('\0')) return null;
    return decoded;
  } catch {
    return null;
  }
};

const splitHashRoute = (hash: string): { path: string; search: string } | null => {
  if (!hash.startsWith('#/')) return null;
  const routeText = hash.slice(1);
  const queryIndex = routeText.indexOf('?');
  if (queryIndex === -1) return { path: routeText, search: '' };
  return {
    path: routeText.slice(0, queryIndex),
    search: routeText.slice(queryIndex),
  };
};

const routeResult = (
  id: AppRouteId,
  mode: RouterMode,
  requestedPath: string,
  canonicalPath: string,
  search: string,
  params: Record<string, string> = {},
  shareCode: string | null = null,
): AppRoute => ({
  id,
  mode,
  requestedPath,
  canonicalPath,
  search,
  params,
  shareCode,
});

export function resolveAppRoute(location: LocationLike): AppRoute {
  const hashRoute = splitHashRoute(location.hash || '');
  const mode: RouterMode = hashRoute ? 'hash' : 'path';
  const rawPath = stripTrailingSlash(hashRoute?.path || location.pathname || '/');
  const search = hashRoute?.search || location.search || '';
  const searchParams = new URLSearchParams(search);
  const legacyShare = !hashRoute && location.hash.startsWith('#share=')
    ? location.hash.slice('#share='.length)
    : null;
  const shareCode = searchParams.get('share') || legacyShare;

  // Legacy share-only links from the old tab UI should reopen the checklist.
  if (legacyShare && (rawPath === '/' || rawPath === '')) {
    return routeResult('checklist', mode, rawPath || '/', APP_PATHS.checklist, search, {}, legacyShare);
  }

  if (rawPath === '/') return routeResult('home', mode, rawPath, APP_PATHS.home, search);
  if (rawPath === '/menu' || rawPath === '/thuc-don') {
    return routeResult('menu', mode, rawPath, APP_PATHS.menu, search);
  }
  if (rawPath === '/goi-y') {
    return routeResult('recommend', mode, rawPath, APP_PATHS.recommend, search);
  }
  if (rawPath === '/mua-sam') {
    return routeResult('checklist', mode, rawPath, APP_PATHS.checklist, search, {}, shareCode);
  }
  if (rawPath === '/tu-dien' || rawPath === '/cong-thuc') {
    return routeResult('wiki', mode, rawPath, APP_PATHS.wiki, search);
  }
  if (rawPath === '/nghien-cuu') {
    return routeResult('research', mode, rawPath, APP_PATHS.research, search);
  }
  if (rawPath === '/quan-tri') {
    return routeResult('editorial', mode, rawPath, APP_PATHS.editorial, search);
  }

  const detailMatch = rawPath.match(/^\/(?:tu-dien|cong-thuc)\/([^/]+)$/);
  if (detailMatch) {
    const id = safeDecodeSegment(detailMatch[1]);
    if (id) {
      return routeResult(
        'wiki-detail',
        mode,
        rawPath,
        `${APP_PATHS.wiki}/${encodeURIComponent(id)}`,
        search,
        { id },
      );
    }
  }

  return routeResult('not-found', mode, rawPath, rawPath, search);
}

export function routeHref(path: string, mode: RouterMode): string {
  if (!path.startsWith('/')) throw new Error('Route path must start with /');
  return mode === 'hash' ? `#${path}` : path;
}
