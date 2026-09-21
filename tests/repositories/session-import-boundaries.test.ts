import { describe, expect, it } from 'vitest';
import { createSessionRepository } from '../../src/repositories/session';

function backup(catalogRevision = 'catalog-a') {
  return JSON.stringify({ format: 'solar-master-chef-session', schemaVersion: 1,
    revision: 1, savedAt: '2026-09-21T00:00:00.000Z',
    catalogRevision, selections: [], inventorySnapshot: [] });
}

function withoutStorage(maxImportBytes: number) {
  let opened = 0;
  const indexedDb = { open: () => { opened++; throw new Error('Storage must not open for rejected backup'); } } as unknown as IDBFactory;
  return { repo: createSessionRepository({ indexedDb, maxImportBytes }), count: () => opened };
}

describe('T10 JSON import preflight boundaries', () => {
  it('enforces UTF-8 byte size, not JavaScript string length, before opening IndexedDB', async () => {
    const json = backup('cà-phê-bữa-sáng');
    expect(new TextEncoder().encode(json).length).toBeGreaterThan(json.length);
    const check = withoutStorage(json.length);
    expect(await check.repo.importJson(json, { catalogRevision: 'cà-phê-bữa-sáng' }))
      .toMatchObject({ ok: false, code: 'IMPORT_TOO_LARGE' });
    expect(check.count()).toBe(0);
  });

  it('rejects unsupported schema version and catalog mismatch before touching storage', async () => {
    const check = withoutStorage(4096);
    const future = JSON.stringify({ ...JSON.parse(backup()) as Record<string, unknown>, schemaVersion: 2 });
    expect(await check.repo.importJson(future, { catalogRevision: 'catalog-a' }))
      .toMatchObject({ ok: false, code: 'VERSION_UNSUPPORTED' });
    expect(await check.repo.importJson(backup(), { catalogRevision: 'catalog-b' }))
      .toMatchObject({ ok: false, code: 'CATALOG_MISMATCH' });
    expect(check.count()).toBe(0);
  });
});
