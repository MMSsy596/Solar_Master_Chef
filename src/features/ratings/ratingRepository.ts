import {
  type PersonalRatingRecord,
  type RatingDraftInput,
  type RatingBackupEnvelope,
  type RatingRepository,
  type RatingResult,
  failRating,
  passRating,
  validateRatingInput,
  validateRatingRecord,
} from './types';

export interface RatingRepositoryOptions {
  indexedDb?: IDBFactory;
  now?: () => Date;
  maxImportBytes?: number;
}

const DB_NAME = 'solar-master-chef-ratings';
const STORE_NAME = 'personal_ratings';
const DB_VERSION = 1;
const DEFAULT_MAX_IMPORT_BYTES = 512 * 1024; // 512 KB

function getStorageError(error: unknown, fallbackCode: 'SAVE_FAILED' | 'READ_FAILED' = 'SAVE_FAILED'): { code: 'QUOTA_EXCEEDED' | 'SAVE_FAILED' | 'READ_FAILED'; message: string } {
  if (error instanceof DOMException) {
    if (error.name === 'QuotaExceededError') {
      return { code: 'QUOTA_EXCEEDED', message: 'Dung lượng lưu trữ trình duyệt đã vượt quá giới hạn' };
    }
    return { code: fallbackCode, message: error.message || 'Lỗi thao tác lưu trữ IndexedDB' };
  }
  if (error instanceof Error) {
    return { code: fallbackCode, message: error.message };
  }
  return { code: fallbackCode, message: 'Lỗi không xác định trong IndexedDB' };
}

export function createRatingRepository(options: RatingRepositoryOptions = {}): RatingRepository {
  const idb =
    options.indexedDb ??
    (typeof globalThis !== 'undefined' && globalThis.indexedDB
      ? globalThis.indexedDB
      : typeof window !== 'undefined'
      ? window.indexedDB
      : undefined);
  const now = options.now ?? (() => new Date());
  const maxImportBytes = options.maxImportBytes ?? DEFAULT_MAX_IMPORT_BYTES;

  async function openDb(): Promise<RatingResult<IDBDatabase>> {
    if (!idb) {
      return failRating('UNAVAILABLE', 'Trình duyệt không hỗ trợ IndexedDB');
    }

    return new Promise((resolve) => {
      let request: IDBOpenDBRequest;
      try {
        request = idb.open(DB_NAME, DB_VERSION);
      } catch (err) {
        resolve(failRating('OPEN_FAILED', err instanceof Error ? err.message : 'Không thể mở IndexedDB'));
        return;
      }

      request.onblocked = () => {
        resolve(failRating('BLOCKED', 'IndexedDB bị chặn bởi một kết nối khác đang mở'));
      };

      request.onerror = () => {
        const err = request.error;
        const mapped = getStorageError(err, 'SAVE_FAILED');
        resolve(failRating('OPEN_FAILED', mapped.message));
      };

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'recipeId' });
        }
      };

      request.onsuccess = () => {
        resolve(passRating(request.result));
      };
    });
  }

  async function getRating(recipeId: string): Promise<RatingResult<PersonalRatingRecord | null>> {
      if (typeof recipeId !== 'string' || recipeId.trim().length === 0) {
        return failRating('INVALID_INPUT', 'Mã công thức không hợp lệ');
      }

      const dbRes = await openDb();
      if (!dbRes.ok) return dbRes;
      const db = dbRes.value;

      return new Promise((resolve) => {
        let settled = false;
        const finish = (res: RatingResult<PersonalRatingRecord | null>) => {
          if (settled) return;
          settled = true;
          db.close();
          resolve(res);
        };

        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const store = tx.objectStore(STORE_NAME);
          const req = store.get(recipeId.trim());

          req.onerror = () => {
            finish(failRating('READ_FAILED', req.error?.message || 'Không thể đọc bản ghi đánh giá'));
          };

          req.onsuccess = () => {
            const result = req.result;
            if (result === undefined || result === null) {
              finish(passRating(null));
              return;
            }
            const validation = validateRatingRecord(result);
            if (!validation.ok) {
              finish(failRating('STORAGE_CORRUPT', `Dữ liệu đánh giá bị lỗi: ${validation.message}`));
              return;
            }
            finish(passRating(validation.value));
          };

          tx.onerror = () => {
            finish(failRating('READ_FAILED', tx.error?.message || 'Giao dịch đọc thất bại'));
          };
        } catch (err) {
          finish(failRating('READ_FAILED', err instanceof Error ? err.message : 'Lỗi truy cập dữ liệu'));
        }
      });
  }

  async function getAllRatings(): Promise<RatingResult<PersonalRatingRecord[]>> {
      const dbRes = await openDb();
      if (!dbRes.ok) return dbRes;
      const db = dbRes.value;

      return new Promise((resolve) => {
        let settled = false;
        const finish = (res: RatingResult<PersonalRatingRecord[]>) => {
          if (settled) return;
          settled = true;
          db.close();
          resolve(res);
        };

        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const store = tx.objectStore(STORE_NAME);
          const req = store.getAll();

          req.onerror = () => {
            finish(failRating('READ_FAILED', req.error?.message || 'Không thể đọc danh sách đánh giá'));
          };

          req.onsuccess = () => {
            const items = req.result;
            if (!Array.isArray(items)) {
              finish(passRating([]));
              return;
            }
            const validRecords: PersonalRatingRecord[] = [];
            for (const item of items) {
              const val = validateRatingRecord(item);
              if (!val.ok) {
                finish(failRating('STORAGE_CORRUPT', `Phát hiện bản ghi bị lỗi cấu trúc: ${val.message}`));
                return;
              }
              validRecords.push(val.value);
            }
            finish(passRating(validRecords));
          };

          tx.onerror = () => {
            finish(failRating('READ_FAILED', tx.error?.message || 'Giao dịch đọc danh sách thất bại'));
          };
        } catch (err) {
          finish(failRating('READ_FAILED', err instanceof Error ? err.message : 'Lỗi truy cập dữ liệu'));
        }
      });
  }

  async function saveRating(input: RatingDraftInput): Promise<RatingResult<PersonalRatingRecord>> {
      const validation = validateRatingInput(input);
      if (!validation.ok) {
        return validation;
      }
      const validatedInput = validation.value;

      const dbRes = await openDb();
      if (!dbRes.ok) return dbRes;
      const db = dbRes.value;

      return new Promise((resolve) => {
        let settled = false;
        let pendingRecord: PersonalRatingRecord | null = null;
        let controlledError: RatingResult<PersonalRatingRecord> | null = null;

        const finish = (res: RatingResult<PersonalRatingRecord>) => {
          if (settled) return;
          settled = true;
          db.close();
          resolve(res);
        };

        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');

          tx.oncomplete = () => {
            if (controlledError) {
              finish(controlledError);
            } else if (pendingRecord) {
              finish(passRating(pendingRecord));
            } else {
              finish(failRating('SAVE_FAILED', 'Giao dịch hoàn tất nhưng không có dữ liệu lưu'));
            }
          };

          tx.onabort = () => {
            if (controlledError) {
              finish(controlledError);
              return;
            }
            const mapped = getStorageError(tx.error, 'SAVE_FAILED');
            finish(failRating(mapped.code, mapped.message));
          };

          tx.onerror = () => {
            // Wait for onabort or handle directly
            if (!controlledError && tx.error) {
              const mapped = getStorageError(tx.error, 'SAVE_FAILED');
              controlledError = failRating(mapped.code, mapped.message);
            }
          };

          const store = tx.objectStore(STORE_NAME);
          const getReq = store.get(validatedInput.recipeId);

          getReq.onerror = () => {
            controlledError = failRating('READ_FAILED', getReq.error?.message || 'Lỗi khi kiểm tra bản ghi cũ');
            tx.abort();
          };

          getReq.onsuccess = () => {
            const existing = getReq.result;
            let createdAt = now().toISOString();
            if (existing !== undefined && existing !== null) {
              const existingVal = validateRatingRecord(existing);
              if (existingVal.ok) {
                createdAt = existingVal.value.createdAt;
              }
            }

            const updatedAt = now().toISOString();
            const recordToSave: PersonalRatingRecord = {
              schemaVersion: 1,
              recipeId: validatedInput.recipeId,
              recipeRevision: validatedInput.recipeRevision,
              rating: validatedInput.rating,
              notes: validatedInput.notes,
              createdAt,
              updatedAt,
            };

            pendingRecord = recordToSave;

            try {
              const putReq = store.put(recordToSave);
              putReq.onerror = () => {
                const mapped = getStorageError(putReq.error, 'SAVE_FAILED');
                controlledError = failRating(mapped.code, mapped.message);
                tx.abort();
              };
            } catch (err) {
              const mapped = getStorageError(err, 'SAVE_FAILED');
              controlledError = failRating(mapped.code, mapped.message);
              tx.abort();
            }
          };
        } catch (err) {
          finish(failRating('SAVE_FAILED', err instanceof Error ? err.message : 'Không thể khởi tạo giao dịch ghi'));
        }
      });
  }

    async function deleteRating(recipeId: string): Promise<RatingResult<boolean>> {
      if (typeof recipeId !== 'string' || recipeId.trim().length === 0) {
        return failRating('INVALID_INPUT', 'Mã công thức không hợp lệ');
      }

      const dbRes = await openDb();
      if (!dbRes.ok) return dbRes;
      const db = dbRes.value;

      return new Promise((resolve) => {
        let settled = false;
        const finish = (res: RatingResult<boolean>) => {
          if (settled) return;
          settled = true;
          db.close();
          resolve(res);
        };

        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.oncomplete = () => finish(passRating(true));
          tx.onabort = () => finish(failRating('SAVE_FAILED', tx.error?.message || 'Giao dịch xóa bị hủy'));
          tx.onerror = () => finish(failRating('SAVE_FAILED', tx.error?.message || 'Lỗi khi xóa bản ghi'));

          const store = tx.objectStore(STORE_NAME);
          store.delete(recipeId.trim());
        } catch (err) {
          finish(failRating('SAVE_FAILED', err instanceof Error ? err.message : 'Lỗi khởi tạo thao tác xóa'));
        }
      });
    }

    async function exportRatingsJson(): Promise<RatingResult<string>> {
      const allRes = await getAllRatings();
      if (!allRes.ok) return allRes;

      const envelope: RatingBackupEnvelope = {
        format: 'solar-master-chef-ratings',
        schemaVersion: 1,
        exportedAt: now().toISOString(),
        ratings: allRes.value,
      };

      try {
        const json = JSON.stringify(envelope, null, 2);
        return passRating(json);
      } catch (err) {
        return failRating('STORAGE_CORRUPT', err instanceof Error ? err.message : 'Không thể tuần tự hóa JSON');
      }
    }

    async function importRatingsJson(
      json: string,
      settings: { confirmReplace?: boolean } = {}
    ): Promise<RatingResult<PersonalRatingRecord[]>> {
      if (typeof json !== 'string' || json.length === 0) {
        return failRating('IMPORT_INVALID', 'Tệp sao lưu rỗng hoặc không đúng định dạng chuỗi');
      }

      const byteLength = new TextEncoder().encode(json).length;
      if (byteLength > maxImportBytes) {
        return failRating('IMPORT_TOO_LARGE', `Dung lượng tệp (${byteLength} bytes) vượt quá mức cho phép (${maxImportBytes} bytes)`);
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(json);
      } catch {
        return failRating('IMPORT_INVALID', 'Nội dung tệp không phải JSON hợp lệ');
      }

      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return failRating('IMPORT_INVALID', 'Gói sao lưu phải là đối tượng hợp lệ');
      }

      const envelope = parsed as Record<string, unknown>;
      if (envelope.format !== 'solar-master-chef-ratings') {
        return failRating('IMPORT_INVALID', 'Định dạng sao lưu không đúng (format khác "solar-master-chef-ratings")');
      }

      if (envelope.schemaVersion !== 1) {
        return failRating('VERSION_UNSUPPORTED', 'Phiên bản schema gói sao lưu không được hỗ trợ');
      }

      if (!Array.isArray(envelope.ratings)) {
        return failRating('IMPORT_INVALID', 'Danh sách đánh giá (ratings) phải là một mảng');
      }

      const seenRecipeIds = new Set<string>();
      const validatedList: PersonalRatingRecord[] = [];

      for (let i = 0; i < envelope.ratings.length; i++) {
        const item = envelope.ratings[i];
        const val = validateRatingRecord(item);
        if (!val.ok) {
          return failRating('IMPORT_INVALID', `Bản ghi thứ ${i + 1} không hợp lệ: ${val.message}`);
        }
        if (seenRecipeIds.has(val.value.recipeId)) {
          return failRating('DUPLICATE_ID', `Phát hiện mã công thức trùng lặp trong tệp sao lưu: "${val.value.recipeId}"`);
        }
        seenRecipeIds.add(val.value.recipeId);
        validatedList.push(val.value);
      }

      const currentRes = await getAllRatings();
      if (!currentRes.ok) return currentRes;

      if (currentRes.value.length > 0 && !settings.confirmReplace) {
        return failRating('CONFIRMATION_REQUIRED', 'Bộ nhớ hiện có đánh giá cá nhân; cần xác nhận rõ ràng để ghi đè');
      }

      const dbRes = await openDb();
      if (!dbRes.ok) return dbRes;
      const db = dbRes.value;

      return new Promise((resolve) => {
        let settled = false;
        const finish = (res: RatingResult<PersonalRatingRecord[]>) => {
          if (settled) return;
          settled = true;
          db.close();
          resolve(res);
        };

        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.oncomplete = () => finish(passRating(validatedList));
          tx.onabort = () => finish(failRating('SAVE_FAILED', tx.error?.message || 'Giao dịch nhập sao lưu bị hủy'));
          tx.onerror = () => finish(failRating('SAVE_FAILED', tx.error?.message || 'Lỗi khi nhập bản ghi vào storage'));

          const store = tx.objectStore(STORE_NAME);
          store.clear();
          for (const rec of validatedList) {
            store.put(rec);
          }
        } catch (err) {
          finish(failRating('SAVE_FAILED', err instanceof Error ? err.message : 'Không thể thực thi giao dịch nhập dữ liệu'));
        }
      });
    }

  return {
    getRating,
    getAllRatings,
    saveRating,
    deleteRating,
    exportRatingsJson,
    importRatingsJson,
  };
}
