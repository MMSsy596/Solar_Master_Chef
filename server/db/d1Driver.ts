import type { DatabaseDriver, SqlParam, SqlRunResult, SqlStatement } from './driver.ts';

export interface CloudflareD1PreparedStatement {
  bind(...values: SqlParam[]): CloudflareD1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ meta?: { changes?: number } }>;
}

export interface CloudflareD1Database {
  prepare(query: string): CloudflareD1PreparedStatement;
  batch(statements: CloudflareD1PreparedStatement[]): Promise<unknown[]>;
  exec(query: string): Promise<unknown>;
}

/**
 * Cloudflare Workers D1 implementation of `DatabaseDriver`.
 */
export class CloudflareD1Driver implements DatabaseDriver {
  readonly dialect = 'cloudflare-d1' as const;
  private readonly d1: CloudflareD1Database;

  constructor(d1: CloudflareD1Database) {
    this.d1 = d1;
  }

  async execScript(sqlScript: string): Promise<void> {
    const chunks = sqlScript
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (chunks.length === 0) return;
    const prepared = chunks.map((chunk) => this.d1.prepare(`${chunk};`));
    await this.d1.batch(prepared);
  }

  async queryAll<T extends Record<string, unknown>>(
    sql: string,
    params: readonly SqlParam[] = [],
  ): Promise<T[]> {
    const stmt = this.d1.prepare(sql).bind(...params);
    const out = await stmt.all<T>();
    return out.results ?? [];
  }

  async queryFirst<T extends Record<string, unknown>>(
    sql: string,
    params: readonly SqlParam[] = [],
  ): Promise<T | null> {
    const stmt = this.d1.prepare(sql).bind(...params);
    return (await stmt.first<T>()) ?? null;
  }

  async execute(sql: string, params: readonly SqlParam[] = []): Promise<SqlRunResult> {
    const stmt = this.d1.prepare(sql).bind(...params);
    const res = await stmt.run();
    return { changes: Number(res.meta?.changes ?? 0) };
  }

  async executeBatch(statements: readonly SqlStatement[]): Promise<void> {
    if (statements.length === 0) return;
    const prepared = statements.map((item) =>
      this.d1.prepare(item.sql).bind(...(item.params ?? [])),
    );
    await this.d1.batch(prepared);
  }

  async close(): Promise<void> {
    // Managed by Cloudflare Workers runtime
  }
}
