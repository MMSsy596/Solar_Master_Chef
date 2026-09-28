import { ResearchError } from './errors.ts';

const TRACKING_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'fbclid',
  'gclid',
  'ref',
  'source',
  'spm',
  'from',
  'yclid',
  '_ga',
  'mc_eid',
  'igshid',
]);

export function canonicalizeUrl(rawUrl: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    throw new ResearchError('INVALID_REQUEST', 'URL không được để trống.');
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new ResearchError('INVALID_REQUEST', `URL không hợp lệ: '${rawUrl}'`);
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new ResearchError('INVALID_REQUEST', `Chỉ hỗ trợ giao thức HTTP/HTTPS, nhận được: '${parsed.protocol}'`);
  }

  // Lowercase hostname
  parsed.hostname = parsed.hostname.toLowerCase();

  // Remove default port
  if ((parsed.protocol === 'http:' && parsed.port === '80') || (parsed.protocol === 'https:' && parsed.port === '443')) {
    parsed.port = '';
  }

  // Strip tracking parameters
  const keysToDelete: string[] = [];
  parsed.searchParams.forEach((_, key) => {
    if (TRACKING_PARAMS.has(key.toLowerCase()) || key.toLowerCase().startsWith('utm_')) {
      keysToDelete.push(key);
    }
  });
  for (const key of keysToDelete) {
    parsed.searchParams.delete(key);
  }

  // Sort remaining parameters
  parsed.searchParams.sort();

  // Strip hash / fragment
  parsed.hash = '';

  let path = parsed.pathname;
  // Normalize trailing slash: strip if path length > 1
  if (path.length > 1 && path.endsWith('/')) {
    path = path.slice(0, -1);
  }
  parsed.pathname = path;

  return parsed.toString();
}

export function extractDomain(canonicalUrl: string): string {
  try {
    const url = new URL(canonicalUrl);
    return url.hostname;
  } catch {
    return 'unknown';
  }
}

/**
 * Generates a stable, deterministic 8-char hex source ID based on canonical URL.
 * Works in both Node and Browser without external dependencies.
 */
export function generateDeterministicSourceId(canonicalUrl: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < canonicalUrl.length; i++) {
    const ch = canonicalUrl.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hashVal = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  const hex = Math.abs(hashVal).toString(16).padStart(8, '0').slice(0, 8);
  return `src-${hex}`;
}

export interface DedupeOptions {
  maxSources?: number;
  maxPerDomain?: number;
}

export function dedupeSources<T extends { url: string }>(
  items: T[],
  options?: DedupeOptions,
): Array<T & { canonicalUrl: string; sourceId: string; domain: string }> {
  const maxSources = options?.maxSources ?? 20;
  const maxPerDomain = options?.maxPerDomain ?? 4;

  const seenUrls = new Set<string>();
  const domainCount = new Map<string, number>();
  const result: Array<T & { canonicalUrl: string; sourceId: string; domain: string }> = [];

  for (const item of items) {
    if (result.length >= maxSources) break;

    let canonical: string;
    try {
      canonical = canonicalizeUrl(item.url);
    } catch {
      continue; // Skip invalid URLs safely
    }

    if (seenUrls.has(canonical)) continue;

    const domain = extractDomain(canonical);
    const count = domainCount.get(domain) ?? 0;
    if (count >= maxPerDomain) continue;

    seenUrls.add(canonical);
    domainCount.set(domain, count + 1);

    const sourceId = generateDeterministicSourceId(canonical);
    result.push({
      ...item,
      canonicalUrl: canonical,
      sourceId,
      domain,
    });
  }

  return result;
}
