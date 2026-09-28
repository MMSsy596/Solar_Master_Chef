import type {
  ResearchClaim,
  RightsStatus,
  SearchRequest,
  SearchResult,
  SourceDocument,
  SourceKind,
} from '../types.ts';

export interface SourceMetadata {
  sourceKind?: SourceKind;
  publisher?: string;
  author?: string | null;
  rightsStatus?: RightsStatus;
  license?: string | null;
  evidence?: string | null;
  structuredClaims?: ResearchClaim[];
}

export interface SourceMetadataProvider {
  getSourceMetadata(url: string): SourceMetadata | undefined;
}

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
  sourceMetadata?: SourceMetadataProvider;
}
