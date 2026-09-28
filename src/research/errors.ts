export type ResearchErrorCode =
  | 'INVALID_REQUEST'
  | 'PROVIDER_NOT_CONFIGURED'
  | 'PROVIDER_QUOTA_EXHAUSTED'
  | 'SEARCH_FAILED'
  | 'FETCH_FAILED'
  | 'SOURCE_TOO_LARGE'
  | 'UNSUPPORTED_CONTENT_TYPE'
  | 'BLOCKED_URL'
  | 'EXTRACTION_FAILED'
  | 'AI_INVALID_JSON'
  | 'AI_SCHEMA_INVALID'
  | 'PIPELINE_PARTIAL'
  | 'EXPORT_FAILED';

export class ResearchError extends Error {
  readonly code: ResearchErrorCode;
  readonly details?: unknown;
  readonly isTransient: boolean;

  constructor(code: ResearchErrorCode, message: string, options?: { details?: unknown; isTransient?: boolean }) {
    super(message);
    this.name = 'ResearchError';
    this.code = code;
    this.details = options?.details;
    this.isTransient = options?.isTransient ?? false;
  }
}

export function isResearchError(error: unknown): error is ResearchError {
  return error instanceof Error && (error as ResearchError).name === 'ResearchError';
}
