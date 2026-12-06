import type { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { DatabaseDriver, SqlParam, SqlRunResult, SqlStatement } from './driver.ts';

export class NodeSqliteDriver implements DatabaseDriver {
  readonly dialect = 'node-sqlite' as const;
  private readonly db: DatabaseSync;
  private closed = false;

  constructor(filename: string = ':memory:') {
    // This adapter runs only in Node. Resolve SQLite at runtime so the
    // browser-oriented test transformer does not try to bundle a native module.
    const sqlite = process.getBuiltinModule('node:sqlite') as typeof import('node:sqlite') | undefined;
    if (!sqlite) throw new Error('Node.js SQLite support is required (Node >= 22.13).');
    const SQLiteDatabase = sqlite.DatabaseSync;
    if (filename !== ':memory:') {
      const resolvedPath = resolve(filename);
      mkdirSync(dirname(resolvedPath), { recursive: true });
      this.db = new SQLiteDatabase(resolvedPath);
      this.db.exec('PRAGMA journal_mode = WAL;');
    } else {
      this.db = new SQLiteDatabase(':memory:');
    }
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.db.exec('PRAGMA busy_timeout = 5000;');
  }

  async execScript(sqlScript: string): Promise<void> {
    this.db.exec(sqlScript);
  }

  async queryAll<T extends Record<string, unknown>>(
    sql: string,
    params: readonly SqlParam[] = [],
  ): Promise<T[]> {
    const stmt = this.db.prepare(sql);
    const rows = stmt.all(...params) as T[];
    return rows;
  }

  async queryFirst<T extends Record<string, unknown>>(
    sql: string,
    params: readonly SqlParam[] = [],
  ): Promise<T | null> {
    const stmt = this.db.prepare(sql);
    const row = stmt.get(...params) as T | undefined;
    return row ?? null;
  }

  async execute(sql: string, params: readonly SqlParam[] = []): Promise<SqlRunResult> {
    const stmt = this.db.prepare(sql);
    const res = stmt.run(...params);
    return { changes: Number(res.changes ?? 0) };
  }

  async executeBatch(statements: readonly SqlStatement[]): Promise<void> {
    if (statements.length === 0) return;
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      for (const item of statements) {
        const stmt = this.db.prepare(item.sql);
        stmt.run(...(item.params ?? []));
      }
      this.db.exec('COMMIT;');
    } catch (err) {
      try {
        this.db.exec('ROLLBACK;');
      } catch {
        // Ignore secondary rollback failure
      }
      throw err;
    }
  }

  async close(): Promise<void> {
    if (!this.closed) {
      this.closed = true;
      this.db.close();
    }
  }
}
