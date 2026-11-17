export type SqlParam = string | number | null;

export interface SqlStatement {
  sql: string;
  params?: readonly SqlParam[];
}

export interface SqlRunResult {
  changes: number;
}

/**
 * Runtime-agnostic SQL driver abstraction supporting both:
 * - Node.js >= 22 built-in `node:sqlite` (`DatabaseSync`)
 * - Cloudflare Workers D1 (`D1Database`)
 */
export interface DatabaseDriver {
  readonly dialect: 'node-sqlite' | 'cloudflare-d1';
  execScript(sqlScript: string): Promise<void>;
  queryAll<T extends Record<string, unknown>>(
    sql: string,
    params?: readonly SqlParam[],
  ): Promise<T[]>;
  queryFirst<T extends Record<string, unknown>>(
    sql: string,
    params?: readonly SqlParam[],
  ): Promise<T | null>;
  execute(sql: string, params?: readonly SqlParam[]): Promise<SqlRunResult>;
  executeBatch(statements: readonly SqlStatement[]): Promise<void>;
  close(): Promise<void>;
}
