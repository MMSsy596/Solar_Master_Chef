import type { Ingredient, Recipe, Source } from '../../src/domain/types.ts';
import type { StepSidecarAnnotation } from '../../src/domain/schedule.ts';
import type { PublicationEntry } from '../../src/research/types.ts';

export interface PublicCatalogResponseDto {
  catalogRevision: string;
  manifest: {
    manifestId: string;
    publishedAt: string;
    approvedCount: number;
  };
  ingredients: Ingredient[];
  recipes: Recipe[];
  sources: Source[];
  stepAnnotations: Record<string, Record<string, StepSidecarAnnotation>>;
}

export interface AttachSourceRequestDto {
  id: string;
  title: string;
  url: string;
  rightsStatus: Source['rightsStatus'];
  rightsEvidence: string | null;
}

export interface PublishRecipeRequestDto {
  recipeId: string;
  reviewer: string;
  qaEvidenceRefs: string[];
  safetyCheck: {
    temperatureVerified: boolean;
    allergenClearanceVerified: boolean;
    servingProtocolCompliant: boolean;
    measurementPolicyCompliant: boolean;
  };
  rights: {
    recipeText: 'approved';
    images: 'approved' | 'none';
    license: string;
    attributionNotice?: string;
    evidenceRefs: string[];
  };
  ownerApproval: {
    approvedBy: string;
    evidenceRef: string;
  };
  sourceVariantIds?: string[];
}

export interface RevokeRecipeRequestDto {
  recipeId: string;
  actor: string;
  reason: string;
}

export interface CandidateReadinessDto {
  recipe: Recipe;
  publicationEntry: PublicationEntry | null;
  hasValidSources: boolean;
  missingIngredientIds: string[];
  readyForReview: boolean;
  blockers: string[];
}

export type DtoParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; errors: string[] };

const SLUG_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CANONICAL_EVIDENCE_REF_RE =
  /^(?:github:issue-comment:[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+#\d+:\d+|github:pr-review:[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+#\d+:\d+|github:commit:[a-f0-9]{40})$/;
const ALLOWED_RIGHTS_STATUS = new Set<Source['rightsStatus']>([
  'unknown',
  'link-only',
  'permission-granted',
  'open-license',
  'public-domain',
]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    return false;
  }
  for (const key of Object.keys(value)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return false;
    }
  }
  return true;
}

function readNonEmptyString(
  obj: Record<string, unknown>,
  field: string,
  maxLen: number,
  errors: string[],
): string {
  const val = obj[field];
  if (typeof val !== 'string' || !val.trim()) {
    errors.push(`${field}: chuỗi không rỗng là bắt buộc`);
    return '';
  }
  const trimmed = val.trim();
  if (trimmed.length > maxLen) {
    errors.push(`${field}: vượt quá giới hạn ${maxLen} ký tự`);
  }
  return trimmed;
}

function readStringArray(
  obj: Record<string, unknown>,
  field: string,
  requireNonEmpty: boolean,
  errors: string[],
): string[] {
  const raw = obj[field];
  if (!Array.isArray(raw)) {
    if (requireNonEmpty) {
      errors.push(`${field}: danh sách chuỗi không rỗng là bắt buộc`);
    }
    return [];
  }
  const cleaned: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (typeof item !== 'string' || !item.trim() || item.trim().length > 250) {
      errors.push(`${field}[${i}]: phần tử không hợp lệ`);
    } else {
      cleaned.push(item.trim());
    }
  }
  if (requireNonEmpty && cleaned.length === 0) {
    errors.push(`${field}: phải có ít nhất 1 mã tham chiếu bằng chứng`);
  }
  return Array.from(new Set(cleaned));
}

export function parseAttachSourceDto(input: unknown): DtoParseResult<AttachSourceRequestDto> {
  if (!isPlainRecord(input)) {
    return { ok: false, errors: ['body: JSON object hợp lệ là bắt buộc'] };
  }

  const errors: string[] = [];
  const id = readNonEmptyString(input, 'id', 80, errors);
  if (id && !SLUG_ID_RE.test(id)) {
    errors.push('id: chỉ chấp nhận chữ thường a-z, chữ số 0-9 và dấu gạch ngang');
  }

  const title = readNonEmptyString(input, 'title', 200, errors);
  const url = readNonEmptyString(input, 'url', 500, errors);
  if (url) {
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        errors.push('url: chỉ chấp nhận giao thức http hoặc https');
      }
    } catch {
      errors.push('url: định dạng URL không hợp lệ');
    }
  }

  const rawRights = input.rightsStatus;
  const rightsStatus: Source['rightsStatus'] =
    typeof rawRights === 'string' && ALLOWED_RIGHTS_STATUS.has(rawRights as Source['rightsStatus'])
      ? (rawRights as Source['rightsStatus'])
      : 'link-only';

  if (rawRights !== undefined && !ALLOWED_RIGHTS_STATUS.has(rawRights as Source['rightsStatus'])) {
    errors.push('rightsStatus: giá trị quyền sử dụng không hợp lệ');
  }

  const rawEvidence = input.rightsEvidence;
  let rightsEvidence: string | null = null;
  if (typeof rawEvidence === 'string' && rawEvidence.trim()) {
    rightsEvidence = rawEvidence.trim().slice(0, 300);
  } else if (rawEvidence !== null && rawEvidence !== undefined && rawEvidence !== '') {
    errors.push('rightsEvidence: phải là chuỗi hoặc null');
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: { id, title, url, rightsStatus, rightsEvidence },
  };
}

export function parsePublishRecipeDto(input: unknown): DtoParseResult<PublishRecipeRequestDto> {
  if (!isPlainRecord(input)) {
    return { ok: false, errors: ['body: JSON object hợp lệ là bắt buộc'] };
  }

  const errors: string[] = [];
  const recipeId = readNonEmptyString(input, 'recipeId', 80, errors);
  if (recipeId && !SLUG_ID_RE.test(recipeId)) {
    errors.push('recipeId: mã công thức không hợp lệ');
  }

  const reviewer = readNonEmptyString(input, 'reviewer', 120, errors);
  const qaEvidenceRefs = readStringArray(input, 'qaEvidenceRefs', true, errors);
  for (const ref of qaEvidenceRefs) {
    if (!CANONICAL_EVIDENCE_REF_RE.test(ref)) {
      errors.push(
        `qaEvidenceRefs: '${ref}' phải theo định dạng chuẩn github:issue-comment:owner/repo#id:commentId, github:pr-review:owner/repo#id:reviewId hoặc github:commit:<40hex>`,
      );
    }
  }

  const rawSafety = input.safetyCheck;
  if (!isPlainRecord(rawSafety)) {
    errors.push('safetyCheck: đối tượng kiểm tra an toàn là bắt buộc');
  }

  const temperatureVerified = isPlainRecord(rawSafety) && rawSafety.temperatureVerified === true;
  const allergenClearanceVerified =
    isPlainRecord(rawSafety) && rawSafety.allergenClearanceVerified === true;
  const servingProtocolCompliant =
    isPlainRecord(rawSafety) && rawSafety.servingProtocolCompliant === true;
  const measurementPolicyCompliant =
    isPlainRecord(rawSafety) && rawSafety.measurementPolicyCompliant === true;

  if (
    !temperatureVerified ||
    !allergenClearanceVerified ||
    !servingProtocolCompliant ||
    !measurementPolicyCompliant
  ) {
    errors.push(
      'safetyCheck: cả 4 tiêu chí an toàn thực phẩm (nhiệt độ, dị ứng, khẩu phần ADR-010, định lượng ADR-009) đều phải đạt true',
    );
  }

  const rawRights = input.rights;
  let license = '';
  let attributionNotice: string | undefined;
  let rightsEvidenceRefs: string[] = [];
  let imagesStatus: 'approved' | 'none' = 'none';

  if (!isPlainRecord(rawRights)) {
    errors.push('rights: thông tin bản quyền là bắt buộc');
  } else {
    if (rawRights.recipeText !== 'approved') {
      errors.push("rights.recipeText: phải được xác nhận 'approved'");
    }
    if (rawRights.images === 'approved' || rawRights.images === 'none') {
      imagesStatus = rawRights.images;
    } else if (rawRights.images !== undefined) {
      errors.push("rights.images: chỉ chấp nhận 'approved' hoặc 'none'");
    }
    license = readNonEmptyString(rawRights, 'license', 160, errors);
    rightsEvidenceRefs = readStringArray(rawRights, 'evidenceRefs', true, errors);
    for (const ref of rightsEvidenceRefs) {
      if (!CANONICAL_EVIDENCE_REF_RE.test(ref)) {
        errors.push(`rights.evidenceRefs: '${ref}' không đúng định dạng bằng chứng GitHub chuẩn`);
      }
    }
    if (typeof rawRights.attributionNotice === 'string' && rawRights.attributionNotice.trim()) {
      attributionNotice = rawRights.attributionNotice.trim().slice(0, 300);
    }
  }

  const rawOwner = input.ownerApproval;
  let approvedBy = '';
  let ownerEvidenceRef = '';
  if (!isPlainRecord(rawOwner)) {
    errors.push('ownerApproval: phê duyệt của Chủ dự án là bắt buộc');
  } else {
    approvedBy = readNonEmptyString(rawOwner, 'approvedBy', 120, errors);
    ownerEvidenceRef = readNonEmptyString(rawOwner, 'evidenceRef', 200, errors);
    if (ownerEvidenceRef && !CANONICAL_EVIDENCE_REF_RE.test(ownerEvidenceRef)) {
      errors.push(
        `ownerApproval.evidenceRef: '${ownerEvidenceRef}' không đúng định dạng bằng chứng GitHub chuẩn`,
      );
    }
  }

  const sourceVariantIds =
    input.sourceVariantIds !== undefined
      ? readStringArray(input, 'sourceVariantIds', false, errors)
      : undefined;

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      recipeId,
      reviewer,
      qaEvidenceRefs,
      safetyCheck: {
        temperatureVerified,
        allergenClearanceVerified,
        servingProtocolCompliant,
        measurementPolicyCompliant,
      },
      rights: {
        recipeText: 'approved',
        images: imagesStatus,
        license,
        attributionNotice,
        evidenceRefs: rightsEvidenceRefs,
      },
      ownerApproval: {
        approvedBy,
        evidenceRef: ownerEvidenceRef,
      },
      sourceVariantIds,
    },
  };
}

export function parseRevokeRecipeDto(input: unknown): DtoParseResult<RevokeRecipeRequestDto> {
  if (!isPlainRecord(input)) {
    return { ok: false, errors: ['body: JSON object hợp lệ là bắt buộc'] };
  }

  const errors: string[] = [];
  const recipeId = readNonEmptyString(input, 'recipeId', 80, errors);
  if (recipeId && !SLUG_ID_RE.test(recipeId)) {
    errors.push('recipeId: mã công thức không hợp lệ');
  }
  const actor = readNonEmptyString(input, 'actor', 120, errors);
  const reason = readNonEmptyString(input, 'reason', 400, errors);

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, value: { recipeId, actor, reason } };
}
