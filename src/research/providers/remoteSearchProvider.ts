import type { SearchRequest, SearchResult } from '../types.ts';
import type { SearchProvider } from './types.ts';
import { ResearchError } from '../errors.ts';

export interface RemoteSearchConfig {
  endpoint?: string;
  apiKey?: string;
}

export class RemoteSearchProvider implements SearchProvider {
  readonly name = 'remote-search';
  private readonly endpoint?: string;
  private readonly apiKey?: string;

  constructor(config?: RemoteSearchConfig) {
    this.endpoint = config?.endpoint ?? (typeof process !== 'undefined' ? process.env?.RESEARCH_SEARCH_ENDPOINT : undefined);
    this.apiKey = config?.apiKey ?? (typeof process !== 'undefined' ? process.env?.RESEARCH_SEARCH_API_KEY : undefined);
  }

  isConfigured(): boolean {
    return Boolean(this.endpoint && this.endpoint.trim());
  }

  async search(input: SearchRequest): Promise<SearchResult[]> {
    if (!this.isConfigured()) {
      throw new ResearchError(
        'PROVIDER_NOT_CONFIGURED',
        'Dịch vụ tìm kiếm từ xa (Search API) chưa được cấu hình. Hãy cấu hình biến môi trường RESEARCH_SEARCH_ENDPOINT hoặc sử dụng chế độ manual / mock.',
      );
    }

    try {
      const response = await fetch(this.endpoint!, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {}),
        },
        body: JSON.stringify({
          query: input.query,
          limit: input.maxResults ?? 10,
          languages: input.languages ?? ['vi'],
        }),
      });

      if (!response.ok) {
        throw new ResearchError('SEARCH_FAILED', `Dịch vụ tìm kiếm trả về mã lỗi HTTP ${response.status}`, {
          isTransient: response.status >= 500 || response.status === 429,
        });
      }

      const data = (await response.json()) as { results?: SearchResult[] };
      return data.results ?? [];
    } catch (err: unknown) {
      if (err instanceof ResearchError) throw err;
      throw new ResearchError('SEARCH_FAILED', `Lỗi khi gọi dịch vụ tìm kiếm: ${err instanceof Error ? err.message : String(err)}`, {
        isTransient: true,
      });
    }
  }
}
