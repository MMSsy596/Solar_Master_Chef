import type { ManualSourcePackItem, ResearchSource, SourceKind } from './types.ts';
import { canonicalizeUrl, extractDomain, generateDeterministicSourceId } from './sourceDedupe.ts';

export class SourceRegistry {
  private readonly sourcesById = new Map<string, ResearchSource>();
  private readonly sourcesByCanonicalUrl = new Map<string, ResearchSource>();

  register(source: ResearchSource): void {
    this.sourcesById.set(source.sourceId, source);
    this.sourcesByCanonicalUrl.set(source.canonicalUrl, source);
  }

  getById(sourceId: string): ResearchSource | undefined {
    return this.sourcesById.get(sourceId);
  }

  getByUrl(url: string): ResearchSource | undefined {
    try {
      const canonical = canonicalizeUrl(url);
      return this.sourcesByCanonicalUrl.get(canonical);
    } catch {
      return undefined;
    }
  }

  hasSource(sourceId: string): boolean {
    return this.sourcesById.has(sourceId);
  }

  list(): ResearchSource[] {
    return Array.from(this.sourcesById.values());
  }

  count(): number {
    return this.sourcesById.size;
  }

  independentDomainCount(): number {
    const domains = new Set<string>();
    for (const source of this.sourcesById.values()) {
      domains.add(extractDomain(source.canonicalUrl));
    }
    return domains.size;
  }

  /**
   * Helper to construct a validated ResearchSource from a manual pack item.
   */
  static fromManualItem(item: ManualSourcePackItem, accessedAt = new Date().toISOString()): ResearchSource {
    const canonical = canonicalizeUrl(item.url);
    const sourceId = generateDeterministicSourceId(canonical);

    return {
      sourceId,
      canonicalUrl: canonical,
      originalUrl: item.url,
      title: item.title ?? null,
      publisher: item.publisher ?? extractDomain(canonical),
      author: item.author ?? null,
      sourceKind: (item.sourceKind as SourceKind) ?? 'recipe',
      language: 'vi',
      accessedAt,
      rights: {
        status: item.rightsStatus ?? 'unknown',
        license: item.license ?? null,
        evidence: null,
      },
      extraction: {
        textAvailable: Boolean(item.excerpt),
        excerptCount: item.excerpt ? 1 : 0,
        truncated: false,
      },
    };
  }
}
