import { describe, it, expect } from 'vitest';
import {
  validateRatingValue,
  validateRatingInput,
  validateRatingRecord,
  assessRatingFreshness,
  type PersonalRatingRecord,
} from '../../../src/features/ratings/types';
import { createRatingRepository } from '../../../src/features/ratings/ratingRepository';

/**
 * Transactional IDB test double for personal ratings.
 * Staged operations become visible only on tx.oncomplete, discarded on abort.
 */
class RatingMemoryIndexedDb {
  records = new Map<string, unknown>();
  writes = 0;
  failOpen = false;
  blockOpen = false;
  failNextPut = false;
  quotaExceededOnPut = false;
  private writeTail: Promise<void> = Promise.resolve();

  factory(): IDBFactory {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const self = this;
    return {
      open() {
        const request = {
          result: undefined as unknown,
          error: null as DOMException | null,
          onupgradeneeded: null as (() => void) | null,
          onsuccess: null as (() => void) | null,
          onerror: null as (() => void) | null,
          onblocked: null as (() => void) | null,
        };

        queueMicrotask(() => {
          if (self.blockOpen) {
            request.onblocked?.();
            return;
          }
          if (self.failOpen) {
            request.error = new DOMException('Storage denied', 'SecurityError');
            request.onerror?.();
            return;
          }
          let exists = false;
          const db = {
            objectStoreNames: { contains: () => exists },
            createObjectStore: () => {
              exists = true;
            },
            close: () => undefined,
            transaction(_name: string, mode: IDBTransactionMode) {
              const readwrite = mode === 'readwrite';
              let release: () => void = () => {};
              const finished = new Promise<void>((resolve) => {
                release = resolve;
              });
              const ready = readwrite ? self.writeTail : Promise.resolve();
              if (readwrite) self.writeTail = finished;

              let aborted = false;
              let pending = 0;
              let completed = false;
              let finishScheduled = false;

              // Staging map for transaction
              const staged = new Map<string, unknown>();
              const deletedKeys = new Set<string>();
              let stagedCleared = false;

              const tx = {
                error: null as DOMException | null,
                oncomplete: null as (() => void) | null,
                onabort: null as (() => void) | null,
                onerror: null as (() => void) | null,
                abort() {
                  if (completed || aborted) return;
                  aborted = true;
                  tx.error = new DOMException('Transaction aborted', 'AbortError');
                  queueMicrotask(() => {
                    tx.onabort?.();
                    release();
                  });
                },
                objectStore() {
                  const scheduleComplete = () => {
                    if (finishScheduled || pending !== 0 || aborted || completed) return;
                    finishScheduled = true;
                    setTimeout(() => {
                      finishScheduled = false;
                      if (pending !== 0 || aborted || completed) return;
                      completed = true;
                      if (readwrite) {
                        if (stagedCleared) {
                          self.records.clear();
                        }
                        for (const key of deletedKeys) {
                          self.records.delete(key);
                        }
                        for (const [k, v] of staged.entries()) {
                          self.records.set(k, structuredClone(v));
                        }
                        self.writes++;
                      }
                      tx.oncomplete?.();
                      release();
                    }, 0);
                  };

                  return {
                    get(key: string) {
                      pending++;
                      const response = {
                        result: undefined as unknown,
                        error: null as DOMException | null,
                        onsuccess: null as (() => void) | null,
                        onerror: null as (() => void) | null,
                      };
                      void ready.then(() =>
                        queueMicrotask(() => {
                          if (aborted) return;
                          if (readwrite && stagedCleared && !staged.has(key)) {
                            response.result = undefined;
                          } else if (readwrite && deletedKeys.has(key)) {
                            response.result = undefined;
                          } else if (readwrite && staged.has(key)) {
                            response.result = structuredClone(staged.get(key));
                          } else {
                            const val = self.records.get(key);
                            response.result = val !== undefined ? structuredClone(val) : undefined;
                          }
                          response.onsuccess?.();
                          pending--;
                          scheduleComplete();
                        })
                      );
                      return response;
                    },

                    getAll() {
                      pending++;
                      const response = {
                        result: [] as unknown[],
                        error: null as DOMException | null,
                        onsuccess: null as (() => void) | null,
                        onerror: null as (() => void) | null,
                      };
                      void ready.then(() =>
                        queueMicrotask(() => {
                          if (aborted) return;
                          const currentMap = new Map(self.records);
                          if (readwrite && stagedCleared) {
                            currentMap.clear();
                          }
                          if (readwrite) {
                            for (const k of deletedKeys) currentMap.delete(k);
                            for (const [k, v] of staged) currentMap.set(k, structuredClone(v));
                          }
                          response.result = Array.from(currentMap.values());
                          response.onsuccess?.();
                          pending--;
                          scheduleComplete();
                        })
                      );
                      return response;
                    },

                    put(value: unknown) {
                      pending++;
                      const response = {
                        result: undefined,
                        error: null as DOMException | null,
                        onsuccess: null as (() => void) | null,
                        onerror: null as (() => void) | null,
                      };
                      queueMicrotask(() => {
                        if (aborted) return;
                        if (self.quotaExceededOnPut) {
                          const quota = new DOMException('Full storage', 'QuotaExceededError');
                          response.error = quota;
                          tx.error = quota;
                          response.onerror?.();
                          tx.abort();
                          return;
                        }
                        if (self.failNextPut) {
                          self.failNextPut = false;
                          const err = new DOMException('Put failed', 'UnknownError');
                          response.error = err;
                          tx.error = err;
                          response.onerror?.();
                          tx.abort();
                          return;
                        }
                        const item = value as { recipeId: string };
                        staged.set(item.recipeId, structuredClone(value));
                        deletedKeys.delete(item.recipeId);
                        response.onsuccess?.();
                        pending--;
                        scheduleComplete();
                      });
                      return response;
                    },

                    delete(key: string) {
                      pending++;
                      const response = {
                        result: undefined,
                        error: null as DOMException | null,
                        onsuccess: null as (() => void) | null,
                        onerror: null as (() => void) | null,
                      };
                      queueMicrotask(() => {
                        if (aborted) return;
                        deletedKeys.add(key);
                        staged.delete(key);
                        response.onsuccess?.();
                        pending--;
                        scheduleComplete();
                      });
                      return response;
                    },

                    clear() {
                      pending++;
                      const response = {
                        result: undefined,
                        error: null as DOMException | null,
                        onsuccess: null as (() => void) | null,
                        onerror: null as (() => void) | null,
                      };
                      queueMicrotask(() => {
                        if (aborted) return;
                        stagedCleared = true;
                        staged.clear();
                        deletedKeys.clear();
                        response.onsuccess?.();
                        pending--;
                        scheduleComplete();
                      });
                      return response;
                    },
                  };
                },
              };

              return tx as unknown as IDBTransaction;
            },
          };

          request.result = db;
          request.onsuccess?.();
        });

        return request as unknown as IDBOpenDBRequest;
      },
    } as unknown as IDBFactory;
  }
}

describe('Rating Validation Domain Logic', () => {
  it('validateRatingValue: từ chối 0, 6, số âm, số thực, NaN, Infinity và chấp nhận 1..5', () => {
    expect(validateRatingValue(0).ok).toBe(false);
    expect(validateRatingValue(6).ok).toBe(false);
    expect(validateRatingValue(-1).ok).toBe(false);
    expect(validateRatingValue(NaN).ok).toBe(false);
    expect(validateRatingValue(Infinity).ok).toBe(false);
    expect(validateRatingValue(-Infinity).ok).toBe(false);
    expect(validateRatingValue(3.5).ok).toBe(false);
    expect(validateRatingValue('5').ok).toBe(false);
    expect(validateRatingValue(null).ok).toBe(false);
    expect(validateRatingValue(undefined).ok).toBe(false);

    expect(validateRatingValue(1)).toEqual({ ok: true, value: 1 });
    expect(validateRatingValue(2)).toEqual({ ok: true, value: 2 });
    expect(validateRatingValue(3)).toEqual({ ok: true, value: 3 });
    expect(validateRatingValue(4)).toEqual({ ok: true, value: 4 });
    expect(validateRatingValue(5)).toEqual({ ok: true, value: 5 });
  });

  it('validateRatingInput: kiểm tra định danh recipeId, recipeRevision, độ dài và ngăn chặn prototype pollution', () => {
    // Empty recipeId
    expect(
      validateRatingInput({
        recipeId: '',
        recipeRevision: 'v1',
        rating: 5,
      }).ok
    ).toBe(false);

    // Whitespace recipeId
    expect(
      validateRatingInput({
        recipeId: '   ',
        recipeRevision: 'v1',
        rating: 5,
      }).ok
    ).toBe(false);

    // Empty recipeRevision
    expect(
      validateRatingInput({
        recipeId: 'pho-bo',
        recipeRevision: '   ',
        rating: 5,
      }).ok
    ).toBe(false);

    // Notes quá 2000 ký tự
    expect(
      validateRatingInput({
        recipeId: 'pho-bo',
        recipeRevision: 'v1',
        rating: 5,
        notes: 'a'.repeat(2001),
      }).ok
    ).toBe(false);

    // Prototype pollution
    const malicious = JSON.parse('{"__proto__": {"polluted": true}, "recipeId": "test", "recipeRevision": "v1", "rating": 5}');
    expect(validateRatingInput(malicious).ok).toBe(false);

    // Hợp lệ
    const valid = validateRatingInput({
      recipeId: '  recipe-pho-bo  ',
      recipeRevision: '  v1  ',
      rating: 4,
      notes: '  Nước dùng ngon  ',
    });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.value.recipeId).toBe('recipe-pho-bo');
      expect(valid.value.recipeRevision).toBe('v1');
      expect(valid.value.rating).toBe(4);
      expect(valid.value.notes).toBe('Nước dùng ngon');
    }
  });

  it('validateRatingRecord: từ chối schemaVersion sai và thời gian không phải ISO', () => {
    const validRecord: PersonalRatingRecord = {
      schemaVersion: 1,
      recipeId: 'pho-bo',
      recipeRevision: 'v1',
      rating: 5,
      notes: 'Rất ngon',
      createdAt: '2026-09-20T10:00:00.000Z',
      updatedAt: '2026-09-20T10:00:00.000Z',
    };
    expect(validateRatingRecord(validRecord).ok).toBe(true);

    // schemaVersion 2 unsupported
    expect(validateRatingRecord({ ...validRecord, schemaVersion: 2 }).ok).toBe(false);

    // Invalid ISO date
    expect(validateRatingRecord({ ...validRecord, createdAt: 'not-a-date' }).ok).toBe(false);
  });

  it('assessRatingFreshness: phát hiện stale revision khi phiên bản công thức thay đổi', () => {
    expect(assessRatingFreshness(null, 'v1')).toEqual({ record: null, isStale: false });

    const record: PersonalRatingRecord = {
      schemaVersion: 1,
      recipeId: 'pho-bo',
      recipeRevision: 'v1',
      rating: 4,
      notes: 'Cần thêm gừng',
      createdAt: '2026-09-20T10:00:00.000Z',
      updatedAt: '2026-09-20T10:00:00.000Z',
    };

    // Khớp phiên bản -> không stale
    const fresh = assessRatingFreshness(record, 'v1');
    expect(fresh.isStale).toBe(false);
    expect(fresh.staleReason).toBeUndefined();

    // Lệch phiên bản (công thức được cập nhật lên v2) -> stale
    const stale = assessRatingFreshness(record, 'v2');
    expect(stale.isStale).toBe(true);
    expect(stale.staleReason).toContain('v1');
    expect(stale.staleReason).toContain('v2');
  });
});

describe('Personal Rating Repository (IndexedDB persistence & atomicity)', () => {
  it('lưu đánh giá mới và khôi phục chính xác (deterministic create & reload)', async () => {
    const memDb = new RatingMemoryIndexedDb();
    const simulatedTime = new Date('2026-09-26T10:00:00.000Z');
    const repo = createRatingRepository({
      indexedDb: memDb.factory(),
      now: () => simulatedTime,
    });

    const saveRes = await repo.saveRating({
      recipeId: 'recipe-bun-cha',
      recipeRevision: 'v1',
      rating: 5,
      notes: 'Chả nướng than thơm ngon',
    });

    expect(saveRes.ok).toBe(true);
    if (!saveRes.ok) return;

    expect(saveRes.value.recipeId).toBe('recipe-bun-cha');
    expect(saveRes.value.recipeRevision).toBe('v1');
    expect(saveRes.value.rating).toBe(5);
    expect(saveRes.value.notes).toBe('Chả nướng than thơm ngon');
    expect(saveRes.value.createdAt).toBe('2026-09-26T10:00:00.000Z');
    expect(saveRes.value.updatedAt).toBe('2026-09-26T10:00:00.000Z');

    // Reload / getRating
    const getRes = await repo.getRating('recipe-bun-cha');
    expect(getRes.ok).toBe(true);
    if (!getRes.ok) return;
    expect(getRes.value).toEqual(saveRes.value);
  });

  it('cập nhật bản ghi đánh giá bảo toàn createdAt và cập nhật updatedAt (idempotent update)', async () => {
    const memDb = new RatingMemoryIndexedDb();
    let simulatedTime = new Date('2026-09-26T10:00:00.000Z');
    const repo = createRatingRepository({
      indexedDb: memDb.factory(),
      now: () => simulatedTime,
    });

    // Lưu lần đầu lúc 10:00
    await repo.saveRating({
      recipeId: 'recipe-bun-cha',
      recipeRevision: 'v1',
      rating: 4,
      notes: 'Hơi mặn một chút',
    });

    // Cập nhật lúc 11:30
    simulatedTime = new Date('2026-09-26T11:30:00.000Z');
    const updateRes = await repo.saveRating({
      recipeId: 'recipe-bun-cha',
      recipeRevision: 'v1',
      rating: 5,
      notes: 'Lần này giảm nước mắm, rất vừa vặn',
    });

    expect(updateRes.ok).toBe(true);
    if (!updateRes.ok) return;

    expect(updateRes.value.rating).toBe(5);
    expect(updateRes.value.notes).toBe('Lần này giảm nước mắm, rất vừa vặn');
    expect(updateRes.value.createdAt).toBe('2026-09-26T10:00:00.000Z');
    expect(updateRes.value.updatedAt).toBe('2026-09-26T11:30:00.000Z');

    // Kiểm tra danh sách chỉ có đúng 1 bản ghi
    const all = await repo.getAllRatings();
    expect(all.ok).toBe(true);
    if (all.ok) {
      expect(all.value).toHaveLength(1);
    }
  });

  it('bảo toàn chính xác định danh phiên bản recipeRevision', async () => {
    const memDb = new RatingMemoryIndexedDb();
    const repo = createRatingRepository({ indexedDb: memDb.factory() });

    await repo.saveRating({
      recipeId: 'recipe-canh-chua',
      recipeRevision: '2026-09-v2.1',
      rating: 5,
    });

    const res = await repo.getRating('recipe-canh-chua');
    expect(res.ok).toBe(true);
    if (res.ok && res.value) {
      expect(res.value.recipeRevision).toBe('2026-09-v2.1');
    }
  });

  it('lỗi QuotaExceededError khi lưu không bao giờ báo lưu thành công và fail-closed', async () => {
    const memDb = new RatingMemoryIndexedDb();
    memDb.quotaExceededOnPut = true;
    const repo = createRatingRepository({ indexedDb: memDb.factory() });

    const res = await repo.saveRating({
      recipeId: 'recipe-kho-to',
      recipeRevision: 'v1',
      rating: 5,
    });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe('QUOTA_EXCEEDED');
      expect(res.message).toContain('vượt quá giới hạn');
    }

    // Không có bản ghi nào bị ghi dở dang
    memDb.quotaExceededOnPut = false;
    const getRes = await repo.getRating('recipe-kho-to');
    expect(getRes.ok).toBe(true);
    if (getRes.ok) {
      expect(getRes.value).toBeNull();
    }
  });

  it('trả về BLOCKED khi kết nối IndexedDB bị chặn', async () => {
    const memDb = new RatingMemoryIndexedDb();
    memDb.blockOpen = true;
    const repo = createRatingRepository({ indexedDb: memDb.factory() });

    const res = await repo.saveRating({
      recipeId: 'test',
      recipeRevision: 'v1',
      rating: 3,
    });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe('BLOCKED');
    }
  });

  it('trả về UNAVAILABLE khi không có môi trường IndexedDB', async () => {
    const repo = createRatingRepository({ indexedDb: undefined });
    // Simulate non-browser environment
    const prevWindow = globalThis.window;
    // @ts-expect-error test simulation
    delete globalThis.window;
    const res = await repo.getRating('test');
    globalThis.window = prevWindow;

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe('UNAVAILABLE');
    }
  });

  it('dữ liệu lưu trữ bị hỏng trong IndexedDB được phát hiện và fail-closed với STORAGE_CORRUPT', async () => {
    const memDb = new RatingMemoryIndexedDb();
    // Đưa dữ liệu bị hỏng trực tiếp vào memory store (ví dụ rating = 99 hoặc thiếu required fields)
    memDb.records.set('corrupt-recipe', {
      schemaVersion: 1,
      recipeId: 'corrupt-recipe',
      recipeRevision: 'v1',
      rating: 99, // Không hợp lệ
      createdAt: '2026-09-20T00:00:00.000Z',
      updatedAt: '2026-09-20T00:00:00.000Z',
    });

    const repo = createRatingRepository({ indexedDb: memDb.factory() });
    const getRes = await repo.getRating('corrupt-recipe');
    expect(getRes.ok).toBe(false);
    if (!getRes.ok) {
      expect(getRes.code).toBe('STORAGE_CORRUPT');
    }

    const allRes = await repo.getAllRatings();
    expect(allRes.ok).toBe(false);
    if (!allRes.ok) {
      expect(allRes.code).toBe('STORAGE_CORRUPT');
    }
  });

  it('xóa bản ghi đánh giá thành công', async () => {
    const memDb = new RatingMemoryIndexedDb();
    const repo = createRatingRepository({ indexedDb: memDb.factory() });

    await repo.saveRating({ recipeId: 'to-delete', recipeRevision: 'v1', rating: 4 });
    expect((await repo.getRating('to-delete')).ok).toBe(true);

    const delRes = await repo.deleteRating('to-delete');
    expect(delRes.ok).toBe(true);

    const afterDel = await repo.getRating('to-delete');
    expect(afterDel.ok).toBe(true);
    if (afterDel.ok) {
      expect(afterDel.value).toBeNull();
    }
  });
});

describe('Export and Import JSON backup envelope', () => {
  it('xuất JSON với format solar-master-chef-ratings và schemaVersion 1', async () => {
    const memDb = new RatingMemoryIndexedDb();
    const repo = createRatingRepository({
      indexedDb: memDb.factory(),
      now: () => new Date('2026-09-26T12:00:00.000Z'),
    });

    await repo.saveRating({
      recipeId: 'recipe-1',
      recipeRevision: 'v1',
      rating: 5,
      notes: 'Tuyệt vời',
    });

    const exportRes = await repo.exportRatingsJson();
    expect(exportRes.ok).toBe(true);
    if (!exportRes.ok) return;

    const parsed = JSON.parse(exportRes.value);
    expect(parsed.format).toBe('solar-master-chef-ratings');
    expect(parsed.schemaVersion).toBe(1);
    expect(parsed.exportedAt).toBe('2026-09-26T12:00:00.000Z');
    expect(parsed.ratings).toHaveLength(1);
    expect(parsed.ratings[0].recipeId).toBe('recipe-1');
  });

  it('nhập tệp sao lưu: từ chối JSON không hợp lệ, format sai hoặc dung lượng quá tải', async () => {
    const memDb = new RatingMemoryIndexedDb();
    const repo = createRatingRepository({
      indexedDb: memDb.factory(),
      maxImportBytes: 100,
    });

    // Không phải JSON
    expect((await repo.importRatingsJson('not-json')).ok).toBe(false);

    // Quá dung lượng
    const largePayload = JSON.stringify({ format: 'solar-master-chef-ratings', schemaVersion: 1, ratings: [] }) + ' '.repeat(100);
    const sizeRes = await repo.importRatingsJson(largePayload);
    expect(sizeRes.ok).toBe(false);
    if (!sizeRes.ok) {
      expect(sizeRes.code).toBe('IMPORT_TOO_LARGE');
    }

    // Format sai (ví dụ format session của T10 thay vì ratings)
    const wrongFormat = JSON.stringify({
      format: 'solar-master-chef-session',
      schemaVersion: 1,
      ratings: [],
    });
    const formatRes = await repo.importRatingsJson(wrongFormat);
    expect(formatRes.ok).toBe(false);
    if (!formatRes.ok) {
      expect(formatRes.code).toBe('IMPORT_INVALID');
    }
  });

  it('nhập tệp sao lưu: từ chối tệp có recipeId trùng lặp (DUPLICATE_ID)', async () => {
    const memDb = new RatingMemoryIndexedDb();
    const repo = createRatingRepository({ indexedDb: memDb.factory() });

    const duplicateEnvelope = JSON.stringify({
      format: 'solar-master-chef-ratings',
      schemaVersion: 1,
      exportedAt: '2026-09-26T12:00:00.000Z',
      ratings: [
        {
          schemaVersion: 1,
          recipeId: 'dup-id',
          recipeRevision: 'v1',
          rating: 4,
          notes: '',
          createdAt: '2026-09-20T00:00:00.000Z',
          updatedAt: '2026-09-20T00:00:00.000Z',
        },
        {
          schemaVersion: 1,
          recipeId: 'dup-id',
          recipeRevision: 'v1',
          rating: 5,
          notes: '',
          createdAt: '2026-09-21T00:00:00.000Z',
          updatedAt: '2026-09-21T00:00:00.000Z',
        },
      ],
    });

    const res = await repo.importRatingsJson(duplicateEnvelope);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe('DUPLICATE_ID');
      expect(res.message).toContain('dup-id');
    }
  });

  it('nhập tệp sao lưu: yêu cầu xác nhận ghi đè khi bộ nhớ đã có dữ liệu (CONFIRMATION_REQUIRED)', async () => {
    const memDb = new RatingMemoryIndexedDb();
    const repo = createRatingRepository({ indexedDb: memDb.factory() });

    // Đã có dữ liệu
    await repo.saveRating({ recipeId: 'old-1', recipeRevision: 'v1', rating: 3 });

    const newBackup = JSON.stringify({
      format: 'solar-master-chef-ratings',
      schemaVersion: 1,
      exportedAt: '2026-09-26T12:00:00.000Z',
      ratings: [
        {
          schemaVersion: 1,
          recipeId: 'new-1',
          recipeRevision: 'v1',
          rating: 5,
          notes: '',
          createdAt: '2026-09-25T00:00:00.000Z',
          updatedAt: '2026-09-25T00:00:00.000Z',
        },
      ],
    });

    // Không truyền confirmReplace -> báo lỗi CONFIRMATION_REQUIRED
    const unconfirmed = await repo.importRatingsJson(newBackup);
    expect(unconfirmed.ok).toBe(false);
    if (!unconfirmed.ok) {
      expect(unconfirmed.code).toBe('CONFIRMATION_REQUIRED');
    }

    // Dữ liệu cũ vẫn được giữ nguyên
    expect((await repo.getRating('old-1')).ok).toBe(true);

    // Truyền confirmReplace: true -> ghi đè thành công
    const confirmed = await repo.importRatingsJson(newBackup, { confirmReplace: true });
    expect(confirmed.ok).toBe(true);

    // old-1 bị xóa, new-1 hiện diện
    const afterImportOld = await repo.getRating('old-1');
    expect(afterImportOld.ok).toBe(true);
    if (afterImportOld.ok) expect(afterImportOld.value).toBeNull();

    const afterImportNew = await repo.getRating('new-1');
    expect(afterImportNew.ok).toBe(true);
    if (afterImportNew.ok) expect(afterImportNew.value?.rating).toBe(5);
  });
});
