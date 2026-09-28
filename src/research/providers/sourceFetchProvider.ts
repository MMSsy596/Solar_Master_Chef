import type { SourceDocument } from '../types.ts';
import type { SourceFetchProvider } from './types.ts';
import { ResearchError } from '../errors.ts';
import { extractExcerpts, sanitizeHtmlToText, safeFetch, type DnsLookupFn } from '../securityGuard.ts';

export interface HttpFetchOptions {
  maxBytes?: number;
  timeoutMs?: number;
  dnsLookup?: DnsLookupFn;
  fetchFn?: typeof fetch;
  maxRetries?: number;
  backoffMs?: number;
}

export class HttpSourceFetchProvider implements SourceFetchProvider {
  readonly name = 'http-fetch';
  private readonly maxBytes: number;
  private readonly timeoutMs: number;
  private readonly dnsLookup?: DnsLookupFn;
  private readonly fetchFn?: typeof fetch;
  private readonly maxRetries: number;
  private readonly backoffMs: number;

  constructor(options?: HttpFetchOptions) {
    this.maxBytes = options?.maxBytes ?? 2_000_000; // 2 MB limit
    this.timeoutMs = options?.timeoutMs ?? 8_000; // 8 seconds
    this.dnsLookup = options?.dnsLookup;
    this.fetchFn = options?.fetchFn;
    this.maxRetries = options?.maxRetries ?? 2;
    this.backoffMs = options?.backoffMs ?? 300;
  }

  async fetchSource(urlStr: string): Promise<SourceDocument> {
    let lastError: unknown;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const { response, finalUrl } = await safeFetch(urlStr, {
          timeoutMs: this.timeoutMs,
          dnsLookup: this.dnsLookup,
          fetchFn: this.fetchFn,
          maxRedirects: 5,
        });

        if (!response.ok) {
          const isTransient = response.status >= 500 || response.status === 429;
          const err = new ResearchError('FETCH_FAILED', `Máy chủ trả về mã HTTP ${response.status}: '${urlStr}'`, {
            details: { status: response.status },
            isTransient,
          });
          if (isTransient && attempt < this.maxRetries) {
            await new Promise((resolve) => setTimeout(resolve, this.backoffMs * Math.pow(2, attempt)));
            continue;
          }
          throw err;
        }

    const contentType = response.headers.get('content-type') ?? '';
    const isTextOrJson = contentType.includes('text/') || contentType.includes('application/json');
    if (!isTextOrJson) {
      throw new ResearchError('UNSUPPORTED_CONTENT_TYPE', `Định dạng dữ liệu không được hỗ trợ: '${contentType}' tại '${urlStr}'`);
    }

    const contentLengthHeader = response.headers.get('content-length');
    if (contentLengthHeader && Number(contentLengthHeader) > this.maxBytes) {
      throw new ResearchError('SOURCE_TOO_LARGE', `Dung lượng trang (${contentLengthHeader} bytes) vượt quá giới hạn cho phép (${this.maxBytes} bytes).`);
    }

    const rawText = await response.text();
    if (rawText.length > this.maxBytes) {
      throw new ResearchError('SOURCE_TOO_LARGE', `Dung lượng nội dung tải về (${rawText.length} bytes) vượt quá giới hạn cho phép (${this.maxBytes} bytes).`);
    }

    const sanitized = sanitizeHtmlToText(rawText);
    const excerpts = extractExcerpts(sanitized);

    // Extract title from HTML <title> tag if available
    const titleMatch = rawText.match(/<title\b[^>]*>(.*?)<\/title>/i);
    const title = titleMatch ? sanitizeHtmlToText(titleMatch[1]) : new URL(finalUrl).hostname;

        return {
          url: urlStr,
          finalUrl,
          statusCode: response.status,
          contentType,
          title: title || 'Nguồn tài liệu món ăn',
          textContent: sanitized,
          excerpts,
          fetchedAt: new Date().toISOString(),
          truncated: false,
        };
      } catch (err: unknown) {
        lastError = err;
        if (err instanceof ResearchError && !err.isTransient) {
          throw err;
        }
        if (attempt < this.maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, this.backoffMs * Math.pow(2, attempt)));
          continue;
        }
      }
    }

    throw lastError;
  }
}
