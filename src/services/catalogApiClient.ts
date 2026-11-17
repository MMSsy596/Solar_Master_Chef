import {
  validateIngredient,
  validateRecipe,
  validateSource,
} from '../domain/contract.ts';
import { validateAnnotationIntegrity } from '../data/fixtureAnnotations.ts';
import type { StepSidecarAnnotation } from '../domain/schedule.ts';
import type { Ingredient, Recipe, Source } from '../domain/types.ts';
import type { PublicationEntry, TrustedPublicationManifest } from '../research/types.ts';

export interface LiveCatalogPayload {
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

export interface EditorialCandidateItem {
  recipe: Recipe;
  publicationEntry: PublicationEntry | null;
  hasValidSources: boolean;
  missingIngredientIds: string[];
  readyForReview: boolean;
  blockers: string[];
}

export interface EditorialAuditEntry {
  id: number;
  action: 'seed_bootstrap' | 'source_attached' | 'recipe_published' | 'recipe_revoked';
  recipeId: string | null;
  actor: string;
  detail: Record<string, unknown>;
  createdAt: string;
}

export interface EditorialOverviewPayload {
  candidates: EditorialCandidateItem[];
  ingredients: Ingredient[];
  sources: Source[];
  auditLog: EditorialAuditEntry[];
  manifest: TrustedPublicationManifest;
}

export type ApiCallResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; code: string; message: string; details?: string[] };

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') ?? '';
  return ct.toLowerCase().includes('application/json');
}

export async function fetchPublicCatalogFromApi(
  signal?: AbortSignal,
): Promise<ApiCallResult<LiveCatalogPayload>> {
  try {
    const res = await fetch('/api/v1/catalog', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal,
    });

    if (!isJsonResponse(res)) {
      return {
        ok: false,
        status: res.status,
        code: 'STATIC_HOST_NO_API',
        message: 'Máy chủ hiện đang chạy chế độ tĩnh (không có tầng API).',
      };
    }

    const body = (await res.json()) as {
      ok?: boolean;
      data?: LiveCatalogPayload;
      code?: string;
      message?: string;
    };

    if (!res.ok || !body.ok || !body.data) {
      return {
        ok: false,
        status: res.status,
        code: body.code ?? 'CATALOG_FETCH_FAILED',
        message: body.message ?? 'Không thể tải danh mục từ máy chủ.',
      };
    }

    // Validate all untrusted network records against domain contracts before accepting into UI state
    const validIngredients: Ingredient[] = [];
    for (const rawIng of body.data.ingredients ?? []) {
      const checked = validateIngredient(rawIng);
      if (!checked.ok) {
        return {
          ok: false,
          status: 502,
          code: 'INVALID_SERVER_INGREDIENT',
          message: 'Dữ liệu nguyên liệu từ máy chủ không hợp lệ theo contract v1.',
          details: checked.errors,
        };
      }
      validIngredients.push(checked.value);
    }

    const validRecipes: Recipe[] = [];
    for (const rawRec of body.data.recipes ?? []) {
      const checked = validateRecipe(rawRec);
      if (!checked.ok) {
        return {
          ok: false,
          status: 502,
          code: 'INVALID_SERVER_RECIPE',
          message: 'Dữ liệu công thức từ máy chủ không hợp lệ theo contract v1.',
          details: checked.errors,
        };
      }
      validRecipes.push(checked.value);
    }

    const validSources: Source[] = [];
    for (const rawSrc of body.data.sources ?? []) {
      const checked = validateSource(rawSrc);
      if (!checked.ok) {
        return {
          ok: false,
          status: 502,
          code: 'INVALID_SERVER_SOURCE',
          message: 'Dữ liệu nguồn từ máy chủ không hợp lệ theo contract v1.',
          details: checked.errors,
        };
      }
      validSources.push(checked.value);
    }

    const rawAnnotations = body.data.stepAnnotations ?? {};
    const annotationCheck = validateAnnotationIntegrity(
      { recipes: validRecipes },
      rawAnnotations,
    );

    return {
      ok: true,
      data: {
        catalogRevision: String(body.data.catalogRevision),
        manifest: body.data.manifest,
        ingredients: validIngredients,
        recipes: validRecipes,
        sources: validSources,
        stepAnnotations: annotationCheck.ok ? rawAnnotations : {},
      },
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      code: 'NETWORK_UNAVAILABLE',
      message: err instanceof Error ? err.message : 'Không có kết nối tới API.',
    };
  }
}

async function callAdminJson<T>(
  path: string,
  adminToken: string,
  init: RequestInit = {},
): Promise<ApiCallResult<T>> {
  try {
    const res = await fetch(path, {
      ...init,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken.trim()}`,
        ...(init.headers ?? {}),
      },
      cache: 'no-store',
    });

    if (!isJsonResponse(res)) {
      return {
        ok: false,
        status: res.status,
        code: 'API_UNREACHABLE',
        message: 'Không kết nối được tới tầng Backend API (/api/v1/admin). Hãy đảm bảo máy chủ Hono đang chạy.',
      };
    }

    const body = (await res.json()) as {
      ok?: boolean;
      data?: T;
      manifest?: T;
      code?: string;
      message?: string;
      errors?: string[];
      details?: string[];
    };

    if (!res.ok || !body.ok) {
      return {
        ok: false,
        status: res.status,
        code: body.code ?? 'ADMIN_REQUEST_FAILED',
        message: body.message ?? 'Yêu cầu quản trị không thành công.',
        details: body.errors ?? body.details,
      };
    }

    return {
      ok: true,
      data: (body.data ?? body.manifest) as T,
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      code: 'NETWORK_ERROR',
      message: err instanceof Error ? err.message : 'Lỗi kết nối mạng tới máy chủ quản trị.',
    };
  }
}

export function fetchEditorialOverviewApi(
  adminToken: string,
): Promise<ApiCallResult<EditorialOverviewPayload>> {
  return callAdminJson<EditorialOverviewPayload>('/api/v1/admin/overview', adminToken, {
    method: 'GET',
  });
}

export function attachCandidateSourceApi(
  adminToken: string,
  recipeId: string,
  payload: {
    id: string;
    title: string;
    url: string;
    rightsStatus: Source['rightsStatus'];
    rightsEvidence: string | null;
  },
): Promise<ApiCallResult<{ recipe: Recipe; source: Source }>> {
  return callAdminJson<{ recipe: Recipe; source: Source }>(
    `/api/v1/admin/recipes/${encodeURIComponent(recipeId)}/sources`,
    adminToken,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export function publishCandidateRecipeApi(
  adminToken: string,
  payload: {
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
  },
): Promise<
  ApiCallResult<{
    recipe: Recipe;
    publicationEntry: PublicationEntry;
    catalogRevision: string;
  }>
> {
  return callAdminJson('/api/v1/admin/publications/publish', adminToken, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function revokePublishedRecipeApi(
  adminToken: string,
  payload: {
    recipeId: string;
    actor: string;
    reason: string;
  },
): Promise<
  ApiCallResult<{
    recipe: Recipe;
    publicationEntry: PublicationEntry;
    catalogRevision: string;
  }>
> {
  return callAdminJson('/api/v1/admin/publications/revoke', adminToken, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchPublicationManifestApi(
  adminToken: string,
): Promise<ApiCallResult<TrustedPublicationManifest>> {
  return callAdminJson<TrustedPublicationManifest>('/api/v1/admin/manifest', adminToken, {
    method: 'GET',
  });
}
