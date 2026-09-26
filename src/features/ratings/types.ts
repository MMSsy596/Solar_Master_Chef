/**
 * Domain types and contracts for personal ratings and private notes (AGY-MVP-CODE-01 / Issue #61).
 *
 * Invariants:
 * - 100% local-only: no login, no backend, no community ratings, no public catalog leakage.
 * - Exact recipe & revision identity: ratings are bound to an exact recipeId and recipeRevision.
 * - Stale revision detection: surfaces when a rating was created for an older recipe revision.
 * - Strict rating values: integer between 1 and 5 inclusive.
 */

export type ValidRatingValue = 1 | 2 | 3 | 4 | 5;

export interface PersonalRatingRecord {
  schemaVersion: 1;
  recipeId: string;
  recipeRevision: string;
  rating: ValidRatingValue;
  notes: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface RatingDraftInput {
  recipeId: string;
  recipeRevision: string;
  rating: number;
  notes?: string;
}

export interface RatingBackupEnvelope {
  format: 'solar-master-chef-ratings';
  schemaVersion: 1;
  exportedAt: string;
  ratings: PersonalRatingRecord[];
}

export type RatingErrorCode =
  | 'INVALID_INPUT'
  | 'INVALID_RATING'
  | 'UNAVAILABLE'
  | 'OPEN_FAILED'
  | 'BLOCKED'
  | 'READ_FAILED'
  | 'SAVE_FAILED'
  | 'QUOTA_EXCEEDED'
  | 'VERSION_UNSUPPORTED'
  | 'STORAGE_CORRUPT'
  | 'IMPORT_INVALID'
  | 'IMPORT_TOO_LARGE'
  | 'CONFIRMATION_REQUIRED'
  | 'DUPLICATE_ID'
  | 'NOT_FOUND';

export type RatingResult<T> =
  | { ok: true; value: T }
  | { ok: false; code: RatingErrorCode; message: string };

export const failRating = <T>(code: RatingErrorCode, message: string): RatingResult<T> => ({
  ok: false,
  code,
  message,
});

export const passRating = <T>(value: T): RatingResult<T> => ({
  ok: true,
  value,
});

const prohibitedKeys = new Set(['__proto__', 'prototype', 'constructor']);

const isSafeObject = (value: unknown): value is Record<string, unknown> =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

export function validateRatingValue(val: unknown): RatingResult<ValidRatingValue> {
  if (typeof val !== 'number' || !Number.isInteger(val)) {
    return failRating('INVALID_RATING', 'Điểm đánh giá phải là số nguyên từ 1 đến 5');
  }
  if (val < 1 || val > 5) {
    return failRating('INVALID_RATING', 'Điểm đánh giá phải nằm trong khoảng từ 1 đến 5 sao');
  }
  return passRating(val as ValidRatingValue);
}

export function validateRatingInput(
  input: unknown
): RatingResult<{ recipeId: string; recipeRevision: string; rating: ValidRatingValue; notes: string }> {
  if (!isSafeObject(input)) {
    return failRating('INVALID_INPUT', 'Dữ liệu đầu vào đánh giá không hợp lệ');
  }

  for (const key of Object.keys(input)) {
    if (prohibitedKeys.has(key)) {
      return failRating('INVALID_INPUT', 'Phát hiện thuộc tính không được phép');
    }
  }

  const { recipeId, recipeRevision, rating, notes } = input;

  if (typeof recipeId !== 'string' || recipeId.trim().length === 0 || recipeId.length > 128) {
    return failRating('INVALID_INPUT', 'Mã công thức (recipeId) không được rỗng và tối đa 128 ký tự');
  }

  if (typeof recipeRevision !== 'string' || recipeRevision.trim().length === 0 || recipeRevision.length > 128) {
    return failRating('INVALID_INPUT', 'Phiên bản công thức (recipeRevision) không được rỗng và tối đa 128 ký tự');
  }

  const ratingCheck = validateRatingValue(rating);
  if (!ratingCheck.ok) {
    return ratingCheck;
  }

  let sanitizedNotes = '';
  if (notes !== undefined && notes !== null) {
    if (typeof notes !== 'string') {
      return failRating('INVALID_INPUT', 'Ghi chú phải là chuỗi văn bản');
    }
    if (notes.length > 2000) {
      return failRating('INVALID_INPUT', 'Ghi chú cá nhân không được vượt quá 2000 ký tự');
    }
    sanitizedNotes = notes.trim();
  }

  return passRating({
    recipeId: recipeId.trim(),
    recipeRevision: recipeRevision.trim(),
    rating: ratingCheck.value,
    notes: sanitizedNotes,
  });
}

export function validateRatingRecord(record: unknown): RatingResult<PersonalRatingRecord> {
  if (!isSafeObject(record)) {
    return failRating('STORAGE_CORRUPT', 'Bản ghi đánh giá không phải là đối tượng hợp lệ');
  }

  for (const key of Object.keys(record)) {
    if (prohibitedKeys.has(key)) {
      return failRating('STORAGE_CORRUPT', 'Bản ghi chứa thuộc tính bị cấm');
    }
  }

  if (record.schemaVersion !== 1) {
    return failRating('VERSION_UNSUPPORTED', 'Phiên bản schema đánh giá không được hỗ trợ');
  }

  const inputCheck = validateRatingInput(record);
  if (!inputCheck.ok) {
    return failRating('STORAGE_CORRUPT', inputCheck.message);
  }

  if (typeof record.createdAt !== 'string' || isNaN(Date.parse(record.createdAt))) {
    return failRating('STORAGE_CORRUPT', 'Thời điểm tạo (createdAt) không đúng định dạng ISO 8601');
  }

  if (typeof record.updatedAt !== 'string' || isNaN(Date.parse(record.updatedAt))) {
    return failRating('STORAGE_CORRUPT', 'Thời điểm cập nhật (updatedAt) không đúng định dạng ISO 8601');
  }

  return passRating({
    schemaVersion: 1,
    recipeId: inputCheck.value.recipeId,
    recipeRevision: inputCheck.value.recipeRevision,
    rating: inputCheck.value.rating,
    notes: inputCheck.value.notes,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  });
}

export interface RatingFreshnessAssessment {
  record: PersonalRatingRecord | null;
  isStale: boolean;
  staleReason?: string;
}

export function assessRatingFreshness(
  record: PersonalRatingRecord | null,
  currentRecipeRevision: string
): RatingFreshnessAssessment {
  if (!record) {
    return { record: null, isStale: false };
  }

  const normalizedCurrent = currentRecipeRevision.trim();
  const isStale = record.recipeRevision !== normalizedCurrent;

  return {
    record,
    isStale,
    staleReason: isStale
      ? `Đánh giá này được ghi cho phiên bản công thức "${record.recipeRevision}", khác với phiên bản hiện tại "${normalizedCurrent}".`
      : undefined,
  };
}

export interface RatingRepository {
  getRating(recipeId: string): Promise<RatingResult<PersonalRatingRecord | null>>;
  getAllRatings(): Promise<RatingResult<PersonalRatingRecord[]>>;
  saveRating(input: RatingDraftInput): Promise<RatingResult<PersonalRatingRecord>>;
  deleteRating(recipeId: string): Promise<RatingResult<boolean>>;
  exportRatingsJson(): Promise<RatingResult<string>>;
  importRatingsJson(json: string, options?: { confirmReplace?: boolean }): Promise<RatingResult<PersonalRatingRecord[]>>;
}
