import type { ManualSourcePack, SearchRequest, SearchResult, SourceDocument } from '../types.ts';
import type { SearchProvider, SourceFetchProvider } from './types.ts';
import { canonicalizeUrl, extractDomain } from '../sourceDedupe.ts';

export class ManualProvider implements SearchProvider, SourceFetchProvider {
  readonly name = 'manual-source-pack';
  private readonly pack: ManualSourcePack;

  constructor(pack: ManualSourcePack) {
    this.pack = pack;
  }

  async search(input: SearchRequest): Promise<SearchResult[]> {
    const q = input.query.toLowerCase().trim();
    return this.pack.sources
      .filter((src) => !q || (src.title?.toLowerCase().includes(q) ?? true) || src.excerpt.toLowerCase().includes(q))
      .map((src) => {
        const canonical = canonicalizeUrl(src.url);
        return {
          url: src.url,
          title: src.title ?? `Tài liệu nghiên cứu: ${canonical}`,
          snippet: src.excerpt.slice(0, 150),
          domain: extractDomain(canonical),
        };
      });
  }

  async fetchSource(url: string): Promise<SourceDocument> {
    const canonical = canonicalizeUrl(url);
    const item = this.pack.sources.find((s) => {
      try {
        return canonicalizeUrl(s.url) === canonical;
      } catch {
        return false;
      }
    });

    if (!item) {
      return {
        url,
        finalUrl: url,
        statusCode: 404,
        contentType: 'text/plain',
        title: null,
        textContent: '',
        excerpts: [],
        fetchedAt: new Date().toISOString(),
        truncated: false,
      };
    }

    const excerpts = [item.excerpt];
    return {
      url: item.url,
      finalUrl: item.url,
      statusCode: 200,
      contentType: 'text/plain; charset=utf-8',
      title: item.title ?? null,
      textContent: item.excerpt,
      excerpts,
      fetchedAt: this.pack.generatedAt || new Date().toISOString(),
      truncated: false,
    };
  }
}
