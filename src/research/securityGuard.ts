import { ResearchError } from './errors.ts';

export type DnsLookupFn = (hostname: string) => Promise<string[]>;

export const defaultDnsLookup: DnsLookupFn = async (hostname: string): Promise<string[]> => {
  // If in Node environment, use dns.promises.lookup
  if (typeof process !== 'undefined' && process.versions?.node) {
    try {
      const dns = await import('node:dns/promises');
      const results = await dns.lookup(hostname, { all: true });
      return results.map((r) => r.address);
    } catch {
      return [];
    }
  }
  return [];
};

export function isPrivateIp(ip: string): boolean {
  const clean = ip.trim().toLowerCase();

  // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1)
  if (clean.startsWith('::ffff:')) {
    const rest = clean.slice(7);
    if (rest.includes('.')) {
      return isPrivateIp(rest);
    }
  }

  // IPv6 checks
  if (clean.includes(':')) {
    if (clean === '::1' || clean === '::') return true;
    // fc00::/7 (fc.. or fd..)
    if (clean.startsWith('fc') || clean.startsWith('fd')) return true;
    // fe80::/10 (fe8.. - feb..)
    if (
      clean.startsWith('fe8') ||
      clean.startsWith('fe9') ||
      clean.startsWith('fea') ||
      clean.startsWith('feb')
    ) {
      return true;
    }
    // ff00::/8 (multicast)
    if (clean.startsWith('ff')) return true;
    return false;
  }

  // IPv4 checks
  const parts = clean.split('.').map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) {
    return false;
  }

  const [b0, b1] = parts;

  if (b0 === 0) return true; // 0.0.0.0/8
  if (b0 === 10) return true; // 10.0.0.0/8
  if (b0 === 127) return true; // 127.0.0.0/8
  if (b0 === 169 && b1 === 254) return true; // 169.254.0.0/16
  if (b0 === 172 && b1 >= 16 && b1 <= 31) return true; // 172.16.0.0/12
  if (b0 === 192 && b1 === 168) return true; // 192.168.0.0/16
  if (b0 === 100 && b1 >= 64 && b1 <= 127) return true; // 100.64.0.0/10 Carrier-grade NAT
  if (b0 === 198 && (b1 === 18 || b1 === 19)) return true; // 198.18.0.0/15
  if (b0 >= 224) return true; // 224.0.0.0/4 Multicast & reserved

  return false;
}

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  'metadata.google.internal',
  'instance-data',
]);

export function validateSafeUrl(urlStr: string): URL {
  if (!urlStr || typeof urlStr !== 'string') {
    throw new ResearchError('INVALID_REQUEST', 'URL không được để trống.');
  }

  let parsed: URL;
  try {
    parsed = new URL(urlStr.trim());
  } catch {
    throw new ResearchError('INVALID_REQUEST', `URL không hợp lệ: '${urlStr}'`);
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new ResearchError('BLOCKED_URL', `Giao thức bị cấm ('${parsed.protocol}'). Chỉ hỗ trợ http/https.`);
  }

  const hostname = parsed.hostname.toLowerCase();

  if (BLOCKED_HOSTNAMES.has(hostname) || hostname.endsWith('.localhost') || hostname.endsWith('.local')) {
    throw new ResearchError('BLOCKED_URL', `Truy cập vào host nội bộ hoặc loopback bị chặn: '${hostname}'`);
  }

  if (isPrivateIp(hostname)) {
    throw new ResearchError('BLOCKED_URL', `Truy cập vào IP riêng tư / link-local / loopback bị chặn: '${hostname}'`);
  }

  return parsed;
}

export interface SafeFetchConfig {
  dnsLookup?: DnsLookupFn;
  fetchFn?: typeof fetch;
  maxRedirects?: number;
  timeoutMs?: number;
  headers?: Record<string, string>;
}

export async function safeFetch(
  urlStr: string,
  config?: SafeFetchConfig,
): Promise<{
  response: Response;
  finalUrl: string;
}> {
  const dnsLookup = config?.dnsLookup ?? defaultDnsLookup;
  const customFetch = config?.fetchFn ?? fetch;
  const maxRedirects = config?.maxRedirects ?? 5;
  const timeoutMs = config?.timeoutMs ?? 8_000;

  let currentUrl = urlStr;
  let redirectCount = 0;

  while (true) {
    const validatedUrl = validateSafeUrl(currentUrl);

    // Resolve DNS and check all returned IPs (NET-R02, NET-R03)
    const resolvedIps = await dnsLookup(validatedUrl.hostname);
    for (const ip of resolvedIps) {
      if (isPrivateIp(ip)) {
        throw new ResearchError(
          'BLOCKED_URL',
          `Host '${validatedUrl.hostname}' được phân giải sang địa chỉ IP nội bộ bị chặn: '${ip}'`,
        );
      }
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let res: Response;
    try {
      res = await customFetch(validatedUrl.toString(), {
        signal: controller.signal,
        redirect: 'manual',
        headers: config?.headers ?? {
          'User-Agent': 'SolarMasterChef-ResearchBot/1.0 (+https://github.com/MMSsy596/Solar_Master_Chef)',
          Accept: 'text/html,application/xhtml+xml,text/plain,application/json;q=0.9,*/*;q=0.8',
        },
      });
    } catch (err: unknown) {
      clearTimeout(timer);
      if (err instanceof Error && err.name === 'AbortError') {
        throw new ResearchError('FETCH_FAILED', `Quá thời gian kết nối tải nguồn (timeout ${timeoutMs}ms): '${currentUrl}'`, {
          isTransient: true,
        });
      }
      throw new ResearchError('FETCH_FAILED', `Không thể tải trang: ${err instanceof Error ? err.message : String(err)}`, {
        isTransient: true,
      });
    } finally {
      clearTimeout(timer);
    }

    // Check redirect status (NET-R01, NET-R05)
    if (res.status >= 300 && res.status < 400) {
      redirectCount++;
      if (redirectCount > maxRedirects) {
        throw new ResearchError('BLOCKED_URL', `Vượt quá giới hạn chuyển hướng (redirect cap: ${maxRedirects})`);
      }

      const location = res.headers.get('location');
      if (!location) {
        throw new ResearchError('FETCH_FAILED', `Phản hồi chuyển hướng HTTP ${res.status} nhưng thiếu header Location.`);
      }

      // Resolve relative redirects
      const nextUrl = new URL(location, validatedUrl).toString();
      currentUrl = nextUrl;
      continue;
    }

    return { response: res, finalUrl: validatedUrl.toString() };
  }
}

export function sanitizeHtmlToText(html: string): string {
  if (!html) return '';

  return html
    // Remove scripts and styles
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
    .replace(/<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi, ' ')
    .replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, ' ')
    // Remove comments
    .replace(/<!--[\s\S]*?-->/g, ' ')
    // Strip tags
    .replace(/<[^>]+>/g, ' ')
    // Decode HTML entities
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    // Collapse whitespace
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractExcerpts(text: string, maxExcerpts = 10): string[] {
  if (!text) return [];

  // Split into sentences / paragraphs
  const sentences = text
    .split(/(?<=[.!?。])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 20 && s.length <= 400);

  return sentences.slice(0, maxExcerpts);
}
