import { ResearchError } from './errors.ts';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  'metadata.google.internal',
  'instance-data',
]);

const PRIVATE_IP_PREFIXES = [
  '10.',
  '192.168.',
  '169.254.', // Link-local / Cloud metadata (AWS, GCP, Azure, etc.)
  '127.',
  '0.',
];

function isPrivate172(ip: string): boolean {
  if (!ip.startsWith('172.')) return false;
  const parts = ip.split('.');
  if (parts.length < 2) return false;
  const second = Number(parts[1]);
  return !Number.isNaN(second) && second >= 16 && second <= 31;
}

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

  for (const prefix of PRIVATE_IP_PREFIXES) {
    if (hostname.startsWith(prefix)) {
      throw new ResearchError('BLOCKED_URL', `Truy cập vào dải IP riêng tư / link-local / metadata bị chặn: '${hostname}'`);
    }
  }

  if (isPrivate172(hostname)) {
    throw new ResearchError('BLOCKED_URL', `Truy cập vào dải IP riêng tư 172.16.0.0/12 bị chặn: '${hostname}'`);
  }

  return parsed;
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
