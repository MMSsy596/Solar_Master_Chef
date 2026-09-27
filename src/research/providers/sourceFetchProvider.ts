import type { SourceDocument } from '../types.ts';
import type { SourceFetchProvider } from './types.ts';
import { ResearchError } from '../errors.ts';
import { extractExcerpts, sanitizeHtmlToText, validateSafeUrl } from '../securityGuard.ts';

export interface HttpFetchOptions {
  maxBytes?: number;
  timeoutMs?: number;
}

export class HttpSourceFetchProvider implements SourceFetchProvider {
  readonly name = 'http-fetch';
  private readonly maxBytes: number;
  private readonly timeoutMs: number;

  constructor(options?: HttpFetchOptions) {
    this.maxBytes = options?.maxBytes ?? 2_000_000; // 2 MB limit
    this.timeoutMs = options?.timeoutMs ?? 8_000; // 8 seconds
  }

  async fetchSource(urlStr: string): Promise<SourceDocument> {
    const validatedUrl = validateSafeUrl(urlStr);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    let response: Response;
    try {
      response = await fetch(validatedUrl.toString(), {
        signal: controller.signal,
        headers: {
          'User-Agent': 'SolarMasterChef-ResearchBot/1.0 (+https://github.com/MMSsy596/Solar_Master_Chef)',
          Accept: 'text/html,application/xhtml+xml,text/plain,application/json;q=0.9,*/*;q=0.8',
        },
        redirect: 'follow',
      });
    } catch (err: unknown) {
      clearTimeout(timer);
      if (err instanceof Error && err.name === 'AbortError') {
        throw new ResearchError('FETCH_FAILED', `Quá thời gian kết nối tải nguồn (timeout ${this.timeoutMs}ms): '${urlStr}'`, {
          isTransient: true,
        });
      }
      throw new ResearchError('FETCH_FAILED', `Không thể tải trang: ${err instanceof Error ? err.message : String(err)}`, {
        isTransient: true,
      });
    } finally {
      clearTimeout(timer);
    }

    // Validate redirect target if redirected
    if (response.url && response.url !== validatedUrl.toString()) {
      validateSafeUrl(response.url);
    }

    if (!response.ok) {
      throw new ResearchError('FETCH_FAILED', `Máy chủ trả về mã HTTP ${response.status}: '${urlStr}'`, {
        details: { status: response.status },
        isTransient: response.status >= 500 || response.status === 429,
      });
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
      throw new ResearchError('SOURCE_TOO_LARGE', `Nội dung trang vượt quá giới hạn cho phép (${this.maxBytes} ký tự).`);
    }

    // Extract title from HTML
    let title: string | null = null;
    const titleMatch = rawText.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (titleMatch) {
      title = sanitizeHtmlToText(titleMatch[1]);
    }

    const textContent = sanitizeHtmlToText(rawText);
    const excerpts = extractExcerpts(textContent, 12);

    return {
      url: urlStr,
      finalUrl: response.url || urlStr,
      statusCode: response.status,
      contentType,
      title,
      textContent: textContent.slice(0, 10_000), // Cap stored text
      excerpts,
      fetchedAt: new Date().toISOString(),
      truncated: textContent.length > 10_000,
    };
  }
}
