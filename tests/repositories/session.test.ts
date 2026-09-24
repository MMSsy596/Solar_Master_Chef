import { describe, expect, it } from 'vitest';
import {
  createSessionRepository, type SessionDraft, type SessionEnvelope,
} from '../../src/repositories/session';

// Minimal transactional IDB double: staged writes become visible on tx completion, never on abort.
// Real browser quota, private mode and eviction still require independent browser QA.
export class MemoryIndexedDb {
  stored: unknown = undefined;
  writes = 0;
  failOpen = false;
  blockOpen = false;
  failNextPut = false;
  private writeTail: Promise<void> = Promise.resolve();

  factory(): IDBFactory {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const self = this;
    return {
      open() {
        const request = { result: undefined as unknown, error: null as DOMException | null,
          onupgradeneeded: null as (() => void) | null, onsuccess: null as (() => void) | null,
          onerror: null as (() => void) | null, onblocked: null as (() => void) | null };
        queueMicrotask(() => {
          if (self.blockOpen) { request.onblocked?.(); return; }
          if (self.failOpen) {
            request.error = new DOMException('Storage denied', 'SecurityError');
            request.onerror?.();
            return;
          }
          let exists = false;
          const db = {
            objectStoreNames: { contains: () => exists },
            createObjectStore: () => { exists = true; },
            close: () => undefined,
            transaction(_name: string, mode: IDBTransactionMode) {
              const readwrite = mode === 'readwrite';
              let release: () => void = () => {};
              const finished = new Promise<void>(resolve => { release = resolve; });
              const ready = readwrite ? self.writeTail : Promise.resolve();
              if (readwrite) self.writeTail = finished;
              let aborted = false;
              let pending = 0;
              let staged: unknown = undefined;
              let hasStage = false;
              let completed = false;
              let finishScheduled = false;
              const tx = {
                error: null as DOMException | null,
                oncomplete: null as (() => void) | null,
                onabort: null as (() => void) | null,
                onerror: null as (() => void) | null,
                abort() {
                  if (completed || aborted) return;
                  aborted = true;
                  tx.error = new DOMException('Transaction aborted', 'AbortError');
                  queueMicrotask(() => { tx.onabort?.(); release(); });
                },
                objectStore() {
                  const scheduleComplete = () => {
                    if (finishScheduled || pending !== 0 || aborted || completed) return;
                    finishScheduled = true;
                    setTimeout(() => {
                      finishScheduled = false;
                      if (pending !== 0 || aborted || completed) return;
                      completed = true;
                      if (hasStage) { self.stored = structuredClone(staged); self.writes++; }
                      tx.oncomplete?.();
                      release();
                    }, 0);
                  };
                  return {
                    get() {
                      pending++;
                      const response = { result: undefined as unknown, error: null,
                        onsuccess: null as (() => void) | null, onerror: null as (() => void) | null };
                      void ready.then(() => queueMicrotask(() => {
                        if (aborted) return;
                        response.result = structuredClone(self.stored);
                        response.onsuccess?.();
                        pending--;
                        scheduleComplete();
                      }));
                      return response;
                    },
                    put(value: unknown) {
                      pending++;
                      const response = { result: undefined, error: null as DOMException | null,
                        onsuccess: null as (() => void) | null, onerror: null as (() => void) | null };
                      queueMicrotask(() => {
                        if (aborted) return;
                        if (self.failNextPut) {
                          self.failNextPut = false;
                          const quota = new DOMException('Full storage', 'QuotaExceededError');
                          response.error = quota;
                          tx.error = quota;
                          response.onerror?.();
                          tx.abort();
                          return;
                        }
                        staged = structuredClone(value);
                        hasStage = true;
                        response.onsuccess?.();
                        pending--;
                        scheduleComplete();
                      });
                      return response;
                    },
                  };
                },
              };
              return tx;
            },
          };
          request.result = db;
          request.onupgradeneeded?.();
          request.onsuccess?.();
        });
        return request;
      },
    } as unknown as IDBFactory;
  }
}

const draft = (): SessionDraft => ({
  catalogRevision: 'catalog-a',
  selections: [{ schemaVersion: 1, selectionId: 'selected-one', recipeId: 'fixture-dish', servings: 4 }],
  inventorySnapshot: [{ schemaVersion: 1, id: 'lot-a', ingredientId: 'fixture-pork',
    stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } },
    form: 'synthetic', safetyStatus: 'safe' }],
});
const clock = () => new Date('2026-09-21T00:00:00.000Z');
const repo = (db: MemoryIndexedDb) => createSessionRepository({ indexedDb: db.factory(), now: clock });

async function saved(db: MemoryIndexedDb): Promise<SessionEnvelope> {
  const result = await repo(db).save(draft());
  if (!result.ok) throw new Error(`${result.code}: ${result.message}`);
  return result.value;
}

describe('T10 session repository Q19/Q20/Q21/Q29', () => {
  it('round-trips menu and ORIGINAL snapshot through reload/export/import without persisting allocation', async () => {
    const db = new MemoryIndexedDb();
    expect(await repo(db).load('catalog-a')).toMatchObject({ ok: true, value: { session: null, needsReevaluation: false } });
    const initial = await saved(db);
    expect(initial).toMatchObject({ schemaVersion: 1, revision: 1, catalogRevision: 'catalog-a', savedAt: clock().toISOString() });
    expect(Object.hasOwn(initial, 'allocation')).toBe(false);
    const loaded = await repo(db).load('catalog-a');
    expect(loaded).toMatchObject({ ok: true, value: { session: initial, needsReevaluation: false } });
    const backup = await repo(db).exportJson();
    expect(backup.ok).toBe(true);
    if (!backup.ok) return;
    expect(Object.hasOwn(JSON.parse(backup.value) as object, 'allocation')).toBe(false);
    const other = new MemoryIndexedDb();
    const imported = await repo(other).importJson(backup.value, { catalogRevision: 'catalog-a' });
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    expect(imported.value.selections).toEqual(draft().selections);
    expect(imported.value.inventorySnapshot).toEqual(draft().inventorySnapshot);
    expect(other.writes).toBe(1);
  });

  it('refuses to silently overwrite, then replaces only after confirmation with exact revision', async () => {
    const db = new MemoryIndexedDb();
    const existing = await saved(db);
    const backup = await repo(db).exportJson();
    if (!backup.ok) throw new Error('Export failed');
    const newSession = JSON.stringify({ ...JSON.parse(backup.value) as SessionEnvelope,
      selections: [{ ...draft().selections[0], servings: 5 }] });
    const unconfirmed = await repo(db).importJson(newSession, { catalogRevision: 'catalog-a' });
    expect(unconfirmed).toMatchObject({ ok: false, code: 'CONFIRMATION_REQUIRED' });
    expect(db.writes).toBe(1);
    expect(await repo(db).importJson(newSession, { catalogRevision: 'catalog-a', confirmReplace: true, expectedRevision: 0 }))
      .toMatchObject({ ok: false, code: 'REVISION_CONFLICT' });
    const confirmed = await repo(db).importJson(newSession, { catalogRevision: 'catalog-a', confirmReplace: true, expectedRevision: existing.revision });
    expect(confirmed).toMatchObject({ ok: true, value: { revision: 2, selections: [{ servings: 5 }] } });
    expect(db.writes).toBe(2);
    expect(await repo(db).save(draft(), { expectedRevision: 1 })).toMatchObject({ ok: false, code: 'REVISION_CONFLICT' });
    expect(db.writes).toBe(2);
  });

  it('rejects malformed JSON, wrong version/format, oversize, dangerous keys and invalid lots without writing', async () => {
    const db = new MemoryIndexedDb();
    const existing = await saved(db);
    const backup = await repo(db).exportJson();
    if (!backup.ok) throw new Error('Export failed');
    const envelope = JSON.parse(backup.value) as SessionEnvelope;
    const invalid: string[] = [
      '{not-json',
      JSON.stringify({ ...envelope, schemaVersion: 2 }),
      JSON.stringify({ ...envelope, format: 'another-app' }),
      JSON.stringify({ ...envelope, selections: [{ ...draft().selections[0], servings: -1 }] }),
      JSON.stringify({ ...envelope, inventorySnapshot: [...draft().inventorySnapshot, draft().inventorySnapshot[0]] }),
      JSON.stringify({ ...envelope, allocation: { bogus: true } }),
      backup.value.replace('"selected-one"', '"__proto__"'),
      JSON.stringify({ ...envelope, inventorySnapshot: [{ ...draft().inventorySnapshot[0], form: '' }] }),
    ];
    for (const value of invalid) {
      const imported = await repo(db).importJson(value, { catalogRevision: 'catalog-a', confirmReplace: true, expectedRevision: existing.revision });
      expect(imported.ok, value.slice(0, 70)).toBe(false);
    }
    const limited = createSessionRepository({ indexedDb: db.factory(), now: clock, maxImportBytes: 200 });
    expect(await limited.importJson(backup.value, { catalogRevision: 'catalog-a' }))
      .toMatchObject({ ok: false, code: 'IMPORT_TOO_LARGE' });
    expect(db.stored).toEqual(existing);
    expect(db.writes).toBe(1);
  });

  it('returns typed quota failure and preserves the previous session, with backup still accessible', async () => {
    const db = new MemoryIndexedDb();
    const existing = await saved(db);
    db.failNextPut = true;
    const changed = draft();
    changed.selections[0].servings = 5;
    expect(await repo(db).save(changed, { expectedRevision: existing.revision }))
      .toMatchObject({ ok: false, code: 'QUOTA_EXCEEDED' });
    expect(db.stored).toEqual(existing);
    expect(db.writes).toBe(1);
    const backup = await repo(db).exportJson();
    expect(backup.ok).toBe(true);
  });

  it('marks stale catalog on load and refuses import for another revision without changes', async () => {
    const db = new MemoryIndexedDb();
    await saved(db);
    expect(await repo(db).load('catalog-b')).toMatchObject({ ok: true, value: { needsReevaluation: true } });
    const backup = await repo(db).exportJson();
    if (!backup.ok) throw new Error('Export failed');
    expect(await repo(db).importJson(backup.value, { catalogRevision: 'catalog-b', confirmReplace: true, expectedRevision: 1 }))
      .toMatchObject({ ok: false, code: 'CATALOG_MISMATCH' });
    expect(db.writes).toBe(1);
  });

  it('handles unavailable, blocked, denied and malformed stored IndexedDB without false saved result', async () => {
    const missing = createSessionRepository({ indexedDb: undefined, now: clock });
    // Explicitly supplied missing factory should not silently access another browser's storage.
    expect(await missing.save(draft())).toMatchObject({ ok: false, code: 'UNAVAILABLE' });
    const blocked = new MemoryIndexedDb(); blocked.blockOpen = true;
    expect(await repo(blocked).save(draft())).toMatchObject({ ok: false, code: 'BLOCKED' });
    const denied = new MemoryIndexedDb(); denied.failOpen = true;
    expect(await repo(denied).save(draft())).toMatchObject({ ok: false, code: 'OPEN_FAILED' });
    const corrupt = new MemoryIndexedDb(); corrupt.stored = { invented: true };
    expect(await repo(corrupt).load('catalog-a')).toMatchObject({ ok: false, code: 'STORAGE_CORRUPT' });
  });

  it('rejects malformed direct saves without losing the previous version', async () => {
    const db = new MemoryIndexedDb();
    const existing = await saved(db);
    const malicious = { ...draft(), inventorySnapshot: [{ ...draft().inventorySnapshot[0],
      stock: { kind: 'known', quantity: { value: NaN, unit: 'g' } } }] } as unknown as SessionDraft;
    expect(await repo(db).save(malicious, { expectedRevision: existing.revision })).toMatchObject({ ok: false, code: 'IMPORT_INVALID' });
    expect(db.stored).toEqual(existing);
    expect(db.writes).toBe(1);
  });

  it('persists and restores asOfDate in session draft and rejects invalid date strings', async () => {
    const db = new MemoryIndexedDb();
    const draftWithDate: SessionDraft = { ...draft(), asOfDate: '2026-09-24' };
    const res = await repo(db).save(draftWithDate);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.asOfDate).toBe('2026-09-24');

    const loaded = await repo(db).load('catalog-a');
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    expect(loaded.value.session?.asOfDate).toBe('2026-09-24');

    // Reject invalid date format
    const invalidDateDraft = { ...draft(), asOfDate: 'not-a-date' } as unknown as SessionDraft;
    const failRes = await repo(db).save(invalidDateDraft, { expectedRevision: res.value.revision });
    expect(failRes).toMatchObject({ ok: false, code: 'IMPORT_INVALID' });
  });
});
