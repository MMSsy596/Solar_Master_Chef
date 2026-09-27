import type { SearchRequest, SearchResult, SourceDocument } from '../types.ts';

export interface SearchProvider {
  readonly name: string;
  search(input: SearchRequest): Promise<SearchResult[]>;
}

export interface SourceFetchProvider {
  readonly name: string;
  fetchSource(url: string): Promise<SourceDocument>;
}

export interface StructuredAiProvider {
  readonly name: string;
  generateJson<T>(input: {
    task: string;
    schemaName: string;
    payload: unknown;
  }): Promise<T>;
}

export interface ResearchProviderRegistry {
  search: SearchProvider;
  sourceFetch: SourceFetchProvider;
  structuredAi?: StructuredAiProvider;
}
