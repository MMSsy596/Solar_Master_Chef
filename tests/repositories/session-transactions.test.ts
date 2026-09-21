import { describe, expect, it } from 'vitest';
import { createSessionRepository, type SessionDraft, type SessionEnvelope } from '../../src/repositories/session';

// Transaction-focused IDB double. A request error may be handled without aborting its transaction;
// successful put requests may also be followed by transaction abort before commit.
// This is NOT browser evidence for incognito, quota, upgrades or eviction.
class TransactionalIdb {
  stored: unknown = undefined;
  writes = 0;
  failPutButComplete = false;
  abortAfterPut = false;
  failUpgrade = false;
  private tail: Promise<void> = Promise.resolve();

  factory(): IDBFactory {
    return {
      open: () => {
        const request = { result: undefined as unknown, error: null as DOMException | null,
          onupgradeneeded: null as (() => void) | null, onsuccess: null as (() => void) | null,
          onerror: null as (() => void) | null, onblocked: null as (() => void) | null };
        queueMicrotask(() => {
          let hasStore = false;
          const db = {
            objectStoreNames: { contains: () => hasStore },
            createObjectStore: () => {
              if (this.failUpgrade) throw new Error('Upgrade failed');
              hasStore = true;
            },
            close: () => undefined,
            transaction: (...args: unknown[]) => {
              const readwrite = args[1] === 'readwrite';
              let release: () => void = () => {};
              const finished = new Promise<void>(resolve => { release = resolve; });
              const ready = readwrite ? this.tail : Promise.resolve();
              if (readwrite) this.tail = finished;
              let pending = 0;
              let aborted = false;
              let completed = false;
              let scheduled = false;
              let stage: unknown;
              let hasStage = false;
              const tx = {
                error: null as DOMException | null,
                oncomplete: null as (() => void) | null,
                onabort: null as (() => void) | null,
                onerror: null as (() => void) | null,
                abort: () => {
                  if (aborted || completed) return;
                  aborted = true;
                  tx.error = new DOMException('Aborted after staging', 'AbortError');
                  queueMicrotask(() => { tx.onabort?.(); release(); });
                },
                objectStore: () => ({
                  get: () => {
                    pending++;
                    const response = { result: undefined as unknown, error: null as DOMException | null,
                      onsuccess: null as (() => void) | null, onerror: null as (() => void) | null };
                    void ready.then(() => queueMicrotask(() => {
                      if (aborted) return;
                      response.result = structuredClone(this.stored);
                      response.onsuccess?.();
                      pending--;
                      scheduleComplete();
                    }));
                    return response;
                  },
                  put: (value: unknown) => {
                    pending++;
                    const response = { error: null as DOMException | null,
                      onsuccess: null as (() => void) | null, onerror: null as (() => void) | null };
                    queueMicrotask(() => {
                      if (aborted) return;
                      if (this.failPutButComplete) {
                        this.failPutButComplete = false;
                        response.error = new DOMException('Handled failed put', 'ConstraintError');
                        response.onerror?.();
                        pending--;
                        scheduleComplete();
                        return;
                      }
                      stage = structuredClone(value);
                      hasStage = true;
                      response.onsuccess?.();
                      pending--;
                      if (this.abortAfterPut) {
                        this.abortAfterPut = false;
                        tx.abort();
                        return;
                      }
                      scheduleComplete();
                    });
                    return response;
                  },
                }),
              };
              const scheduleComplete = () => {
                if (scheduled || pending !== 0 || completed || aborted) return;
                scheduled = true;
                setTimeout(() => {
                  scheduled = false;
                  if (pending !== 0 || completed || aborted) return;
                  completed = true;
                  if (hasStage) { this.stored = structuredClone(stage); this.writes++; }
                  tx.oncomplete?.();
                  release();
                }, 0);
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

const draft = (servings = 4): SessionDraft => ({
  catalogRevision: 'catalog-a',
  selections: [{ schemaVersion: 1, selectionId: 'menu-one', recipeId: 'fixture-dish', servings }],
  inventorySnapshot: [{ schemaVersion: 1, id: 'lot-one', ingredientId: 'fixture-pork',
    stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } }, form: 'synthetic', safetyStatus: 'safe' }],
});
const repository = (db: TransactionalIdb) => createSessionRepository({
  indexedDb: db.factory(), now: () => new Date('2026-09-21T00:00:00.000Z'),
});
async function initial(db: TransactionalIdb): Promise<SessionEnvelope> {
  const result = await repository(db).save(draft());
  if (!result.ok) throw new Error(result.message);
  return result.value;
}

describe('T10 transactional and concurrent regressions', () => {
  it('never reports a successful save after a handled put error followed by transaction completion', async () => {
    const db = new TransactionalIdb();
    const previous = await initial(db);
    db.failPutButComplete = true;
    expect(await repository(db).save(draft(5), { expectedRevision: previous.revision }))
      .toMatchObject({ ok: false, code: 'SAVE_FAILED' });
    expect(db.stored).toEqual(previous);
    expect(db.writes).toBe(1);
    expect(await repository(db).exportJson()).toMatchObject({ ok: true });
  });

  it('does not claim success or commit staged data if transaction aborts AFTER put success', async () => {
    const db = new TransactionalIdb();
    const previous = await initial(db);
    db.abortAfterPut = true;
    expect(await repository(db).save(draft(5), { expectedRevision: previous.revision }))
      .toMatchObject({ ok: false, code: 'SAVE_FAILED' });
    expect(db.stored).toEqual(previous);
    expect(db.writes).toBe(1);
  });

  it('serializes concurrent writes and rejects the stale revision rather than overwriting silently', async () => {
    const db = new TransactionalIdb();
    const previous = await initial(db);
    const [first, second] = await Promise.all([
      repository(db).save(draft(5), { expectedRevision: previous.revision }),
      repository(db).save(draft(6), { expectedRevision: previous.revision }),
    ]);
    expect(first).toMatchObject({ ok: true, value: { revision: 2, selections: [{ servings: 5 }] } });
    expect(second).toMatchObject({ ok: false, code: 'REVISION_CONFLICT' });
    expect(db.writes).toBe(2);
    expect(db.stored).toMatchObject({ revision: 2, selections: [{ servings: 5 }] });
  });

  it('serializes two confirmed imports and preserves the winner without double replacement', async () => {
    const db = new TransactionalIdb();
    const previous = await initial(db);
    const exported = await repository(db).exportJson();
    if (!exported.ok) throw new Error('Initial export missing');
    const incoming = JSON.stringify({ ...JSON.parse(exported.value) as SessionEnvelope,
      selections: draft(7).selections });
    const settings = { catalogRevision: 'catalog-a', confirmReplace: true, expectedRevision: previous.revision };
    const [first, second] = await Promise.all([
      repository(db).importJson(incoming, settings), repository(db).importJson(incoming, settings),
    ]);
    expect(first).toMatchObject({ ok: true, value: { revision: 2 } });
    expect(second).toMatchObject({ ok: false, code: 'REVISION_CONFLICT' });
    expect(db.writes).toBe(2);
  });

  it('fails on an upgrade error without claiming a stored session exists', async () => {
    const db = new TransactionalIdb();
    db.failUpgrade = true;
    expect(await repository(db).save(draft())).toMatchObject({ ok: false, code: 'OPEN_FAILED' });
    expect(db.writes).toBe(0);
  });
});
