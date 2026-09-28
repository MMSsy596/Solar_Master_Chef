import type { ManualSourcePack, ResearchClaim, SearchRequest, SearchResult, SourceDocument } from '../types.ts';
import type { SearchProvider, SourceFetchProvider, SourceMetadata, SourceMetadataProvider } from './types.ts';
import { canonicalizeUrl, extractDomain } from '../sourceDedupe.ts';

export class ManualProvider implements SearchProvider, SourceFetchProvider, SourceMetadataProvider {
  readonly name = 'manual-source-pack';
  private readonly pack: ManualSourcePack;

  constructor(pack: ManualSourcePack) {
    this.pack = pack;
  }

  getSourceMetadata(url: string): SourceMetadata | undefined {
    const canonical = canonicalizeUrl(url);
    const item = this.pack.sources.find((s) => {
      try {
        return canonicalizeUrl(s.url) === canonical;
      } catch {
        return false;
      }
    });
    if (!item) return undefined;
    return {
      sourceKind: item.sourceKind,
      publisher: item.publisher,
      author: item.author,
      rightsStatus: item.rightsStatus,
      license: item.license,
      structuredClaims: item.structuredClaims,
    };
  }

  getStructuredClaimsMap(): Map<string, ResearchClaim[]> {
    const map = new Map<string, ResearchClaim[]>();
    for (const src of this.pack.sources) {
      if (src.structuredClaims && src.structuredClaims.length > 0) {
        map.set(src.url, src.structuredClaims);
        try {
          map.set(canonicalizeUrl(src.url), src.structuredClaims);
        } catch {
          // ignore
        }
      }
    }
    return map;
  }

  async search(input: SearchRequest): Promise<SearchResult[]> {
    const qTokens = input.query.toLowerCase().trim().split(/\s+/).filter((t) => t.length > 1);
    return this.pack.sources
      .filter((src) => {
        if (!qTokens.length) return true;
        const text = `${src.title ?? ''} ${src.excerpt}`.toLowerCase();
        return qTokens.some((token) => text.includes(token));
      })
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
