import { describe, expect, it } from 'vitest';
import { createSessionRepository, type SessionDraft } from '../../src/repositories/session';

const backup = () => ({
  format: 'solar-master-chef-session', schemaVersion: 1, catalogRevision: 'catalog-a',
  revision: 1, savedAt: '2026-09-21T00:00:00.000Z',
  selections: [] as unknown[], inventorySnapshot: [] as unknown[],
});

function guard() {
  let opened = 0;
  const factory = { open() { opened++; throw new Error('Should reject before IDB open'); } } as unknown as IDBFactory;
  const repository = createSessionRepository({ indexedDb: factory, maxImportBytes: 1024 });
  return { repository, count: () => opened };
}

describe('T10 hostile backup preflight', () => {
  it('rejects actual prototype-pollution keys at top level and within nested selection overrides BEFORE opening storage', async () => {
    const check = guard();
    const top = JSON.parse(JSON.stringify(backup())) as Record<string, unknown>;
    Object.defineProperty(top, '__proto__', { enumerable: true, value: { danger: true } });
    const nested = backup();
    nested.selections = [{ schemaVersion: 1, selectionId: 'selected-one', recipeId: 'fixture-dish', servings: 4,
      overrides: JSON.parse('{"__proto__":{"polluted":true}}') as Record<string, unknown> }];
    for (const value of [JSON.stringify(top), JSON.stringify(nested)]) {
      expect(await check.repository.importJson(value, { catalogRevision: 'catalog-a' }))
        .toMatchObject({ ok: false, code: 'IMPORT_INVALID' });
    }
    expect(check.count()).toBe(0);
    expect((Object.prototype as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('rejects invalid version, oversized import and cyclic/malformed direct drafts before touching IndexedDB', async () => {
    const check = guard();
    expect(await check.repository.importJson(JSON.stringify({ ...backup(), schemaVersion: 2 }), { catalogRevision: 'catalog-a' }))
      .toMatchObject({ ok: false, code: 'VERSION_UNSUPPORTED' });
    expect(await check.repository.importJson(JSON.stringify({ ...backup(), padding: 'x'.repeat(2048) }), { catalogRevision: 'catalog-a' }))
      .toMatchObject({ ok: false, code: 'IMPORT_TOO_LARGE' });
    const cyclic: SessionDraft = { catalogRevision: 'catalog-a', selections: [], inventorySnapshot: [] };
    const line = { schemaVersion: 1, id: 'lot-a', ingredientId: 'fixture-pork', form: 'synthetic', safetyStatus: 'safe', stock: { kind: 'unknown' } };
    cyclic.inventorySnapshot = [line] as SessionDraft['inventorySnapshot'];
    Object.assign(line, { recursive: cyclic });
    expect(await check.repository.save(cyclic)).toMatchObject({ ok: false, code: 'IMPORT_INVALID' });
    expect(check.count()).toBe(0);
  });
});
