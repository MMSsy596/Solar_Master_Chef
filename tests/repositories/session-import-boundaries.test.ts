import { describe, expect, it } from 'vitest';
import {
  createSessionRepository,
  parseSessionEnvelopeJson,
  type SessionEnvelope,
  type SessionDraft,
} from '../../src/repositories/session';
import { MemoryIndexedDb } from './session.test';

function backup(catalogRevision = 'catalog-a', extra: Partial<SessionEnvelope> = {}) {
  return JSON.stringify({
    format: 'solar-master-chef-session',
    schemaVersion: 1,
    revision: 1,
    savedAt: '2026-09-21T00:00:00.000Z',
    catalogRevision,
    selections: [],
    inventorySnapshot: [],
    ...extra,
  });
}

function withoutStorage(maxImportBytes: number) {
  let opened = 0;
  const indexedDb = {
    open: () => {
      opened++;
      throw new Error('Storage must not open for rejected backup');
    },
  } as unknown as IDBFactory;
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

  it('parseSessionEnvelopeJson pure preflight validates payload without storage', () => {
    const validJson = backup('cat-1');
    const parsed = parseSessionEnvelopeJson(validJson);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.catalogRevision).toBe('cat-1');

    const invalidJson = '{ bad json';
    expect(parseSessionEnvelopeJson(invalidJson)).toMatchObject({ ok: false, code: 'IMPORT_INVALID' });

    const oversized = parseSessionEnvelopeJson(validJson, 10);
    expect(oversized).toMatchObject({ ok: false, code: 'IMPORT_TOO_LARGE' });
  });

  it('blocks storage access completely when validateBeforeWrite preflight rejects the envelope', async () => {
    const check = withoutStorage(4096);
    const payloadWithDraftDish = backup('catalog-a', {
      selections: [
        { schemaVersion: 1, selectionId: 'sel-draft', recipeId: 'dish-draft-only', servings: 4 },
      ],
    });

    const res = await check.repo.importJson(payloadWithDraftDish, {
      catalogRevision: 'catalog-a',
      validateBeforeWrite: (envelope) => {
        const hasDraft = envelope.selections.some(s => s.recipeId === 'dish-draft-only');
        if (hasDraft) {
          return { ok: false, code: 'IMPORT_INVALID', message: 'Món nháp không được nhập vào production' };
        }
        return { ok: true };
      },
    });

    expect(res).toMatchObject({
      ok: false,
      code: 'IMPORT_INVALID',
      message: 'Món nháp không được nhập vào production',
    });
    // Khẳng định 100%: indexedDb.open không hề được gọi!
    expect(check.count()).toBe(0);
  });

  it('ensures import atomicity: existing session and revision in storage are NEVER modified if pre-write validation fails', async () => {
    const db = new MemoryIndexedDb();
    const repo = createSessionRepository({
      indexedDb: db.factory(),
      now: () => new Date('2026-09-24T10:00:00.000Z'),
    });

    // 1. Lưu phiên ban đầu (revision 1)
    const initialDraft: SessionDraft = {
      catalogRevision: 'catalog-a',
      selections: [{ schemaVersion: 1, selectionId: 'sel-ok', recipeId: 'dish-public', servings: 2 }],
      inventorySnapshot: [],
    };
    const saveInit = await repo.save(initialDraft);
    expect(saveInit.ok).toBe(true);
    if (!saveInit.ok) return;
    expect(saveInit.value.revision).toBe(1);
    expect(db.writes).toBe(1);

    // 2. Thử nhập một tệp sao lưu chứa món không đủ điều kiện (bị validateBeforeWrite từ chối)
    const backupWithIneligible = backup('catalog-a', {
      selections: [{ schemaVersion: 1, selectionId: 'sel-ineligible', recipeId: 'dish-ineligible', servings: 4 }],
    });

    const importRes = await repo.importJson(backupWithIneligible, {
      catalogRevision: 'catalog-a',
      confirmReplace: true,
      expectedRevision: 1,
      validateBeforeWrite: (envelope) => {
        const ineligible = envelope.selections.some(s => s.recipeId === 'dish-ineligible');
        if (ineligible) {
          return { ok: false, code: 'IMPORT_INVALID', message: 'Món dish-ineligible không đủ điều kiện' };
        }
        return { ok: true };
      },
    });

    // Khẳng định:
    // 1. Thao tác nhập trả về lỗi thất bại
    expect(importRes.ok).toBe(false);
    if (importRes.ok) return;
    expect(importRes.code).toBe('IMPORT_INVALID');

    // 2. Số lần ghi vào DB không hề tăng (vẫn là 1)
    expect(db.writes).toBe(1);

    // 3. Dữ liệu trong DB vẫn là phiên bản cũ #1 với selections gốc
    const loaded = await repo.load('catalog-a');
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    expect(loaded.value.session?.revision).toBe(1);
    expect(loaded.value.session?.selections[0].recipeId).toBe('dish-public');
  });
});

