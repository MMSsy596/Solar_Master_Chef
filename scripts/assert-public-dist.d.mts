export interface DistLeakHit {
  file: string;
  match: string;
  type: 'sentinel' | 'pattern';
}

export interface DistAuditResult {
  files: string[];
  hits: DistLeakHit[];
}

export interface DistAuditOptions {
  sentinels?: string[];
  patterns?: RegExp[];
}

export const forbiddenSentinels: string[];
export const forbiddenPatterns: RegExp[];
export function walk(directory: string): Promise<string[]>;
export function assertPublicDist(distPath?: string, options?: DistAuditOptions): Promise<DistAuditResult>;
