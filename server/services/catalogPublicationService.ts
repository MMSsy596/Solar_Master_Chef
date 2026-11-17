import {
  validateIngredient,
  validateRecipe,
  validateSource,
} from '../../src/domain/contract.ts';
import { validatePublicationManifest } from '../../src/research/validators.ts';
import { sha256RecipeDigest } from '../../src/publication/canonicalRecipe.ts';
import { validateAnnotationIntegrity } from '../../src/data/fixtureAnnotations.ts';
import type { StepSidecarAnnotation } from '../../src/domain/schedule.ts';
import { SEED_CANDIDATE_STEP_ANNOTATIONS } from '../db/seedStepAnnotations.ts';
import type { Ingredient, Recipe, Source } from '../../src/domain/types.ts';
import type { PublicationEntry, TrustedPublicationManifest } from '../../src/research/types.ts';
import type {
  AttachSourceRequestDto,
  CandidateReadinessDto,
  PublicCatalogResponseDto,
  PublishRecipeRequestDto,
  RevokeRecipeRequestDto,
} from '../dto/catalogDto.ts';
import type {
  CatalogRepository,
  EditorialAuditRecord,
} from '../repositories/catalogRepository.ts';

export class ServiceDomainError extends Error {
  readonly statusCode: 400 | 404 | 409 | 422;
  readonly code: string;
  readonly details: string[];

  constructor(
    statusCode: 400 | 404 | 409 | 422,
    code: string,
    message: string,
    details: string[] = [],
  ) {
    super(message);
    this.name = 'ServiceDomainError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

function cyrb53(str: string, seed = 0): number {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

export function computeCatalogBundleRevision(bundle: {
  ingredients: Ingredient[];
  recipes: Recipe[];
  sources: Source[];
}): string {
  return `rev-${cyrb53(JSON.stringify(bundle)).toString(36)}`;
}

export class CatalogPublicationService {
  private readonly repo: CatalogRepository;
  private readonly nowFn: () => Date;

  constructor(repo: CatalogRepository, nowFn: () => Date = () => new Date()) {
    this.repo = repo;
    this.nowFn = nowFn;
  }

  /**
   * Returns the trusted public catalog.
   * Fail-closed: only recipes with an active, non-revoked PublicationEntry whose
   * `sha256RecipeDigest` matches the stored Recipe and passes `validateRecipe` are included.
   */
  async getPublicCatalog(): Promise<PublicCatalogResponseDto> {
    const [publicIngredientRows, allSourceRows, allRecipeRows, pubEntries] = await Promise.all([
      this.repo.listIngredients('public'),
      this.repo.listSources(),
      this.repo.listRecipes('public'),
      this.repo.listPublicationEntries(),
    ]);

    const recipesById = new Map(allRecipeRows.map((r) => [r.id, r]));
    const sourcesById = new Map(allSourceRows.map((s) => [s.id, s]));

    const approvedRecipes: Recipe[] = [];
    const requiredSourceIds = new Set<string>();
    const stepAnnotations: Record<string, Record<string, StepSidecarAnnotation>> = {};
    let latestPublishedAt = '2026-09-27T00:00:00Z';

    for (const pub of pubEntries) {
      if (pub.revoked || pub.entry.revoked) {
        continue;
      }
      const stored = recipesById.get(pub.recipeId);
      if (!stored) {
        continue;
      }

      // Fail-closed digest & contract check on every read
      const actualDigest = sha256RecipeDigest(stored.recipe);
      if (actualDigest !== pub.recipeContentDigest || actualDigest !== pub.entry.recipeContentDigest) {
        continue;
      }

      const validated = validateRecipe(stored.recipe);
      if (!validated.ok) {
        continue;
      }

      if (validated.value.status !== 'published' && validated.value.status !== 'verified') {
        continue;
      }

      approvedRecipes.push(validated.value);
      for (const sid of validated.value.sourceIds) {
        requiredSourceIds.add(sid);
      }

      const baseStepMap = SEED_CANDIDATE_STEP_ANNOTATIONS[validated.value.id];
      if (baseStepMap) {
        const stampedMap: Record<string, StepSidecarAnnotation> = {};
        for (const [stepId, ann] of Object.entries(baseStepMap)) {
          stampedMap[stepId] = {
            ...ann,
            reviewedBy: pub.entry.qa.reviewer,
            reviewedAt: pub.entry.qa.reviewedAt.slice(0, 10),
            evidenceRef: pub.entry.qa.evidenceRefs[0],
          };
        }
        stepAnnotations[validated.value.id] = stampedMap;
      }

      if (pub.publishedAt > latestPublishedAt) {
        latestPublishedAt = pub.publishedAt;
      }
    }

    const integrityCheck = validateAnnotationIntegrity({ recipes: approvedRecipes }, stepAnnotations);
    const verifiedAnnotations = integrityCheck.ok ? stepAnnotations : {};

    const validatedPublicIngredients: Ingredient[] = [];
    for (const ingRow of publicIngredientRows) {
      const ingCheck = validateIngredient(ingRow.ingredient);
      if (ingCheck.ok) {
        validatedPublicIngredients.push(ingCheck.value);
      }
    }

    // Maintain 100% ContractBundle referential integrity (`validateBundle`) whenever >= 1 recipe is live,
    // while keeping `sources: []` in safe-empty mode (`approvedRecipes.length === 0`).
    if (approvedRecipes.length > 0) {
      for (const ing of validatedPublicIngredients) {
        const linked = [
          ...ing.sourceIds,
          ...(ing.edibleYield.kind === 'known' ? ing.edibleYield.sourceIds : []),
          ...(ing.allergenEvidence?.sourceIds ?? []),
          ...(ing.allergenClearance?.sourceIds ?? []),
        ];
        for (const sid of linked) {
          requiredSourceIds.add(sid);
        }
      }
    }

    const projectedSources: Source[] = [];
    for (const sid of requiredSourceIds) {
      const srcRow = sourcesById.get(sid);
      if (!srcRow) continue;
      const srcCheck = validateSource(srcRow.source);
      if (srcCheck.ok) {
        projectedSources.push(srcCheck.value);
      }
    }

    const bundle = {
      ingredients: validatedPublicIngredients,
      recipes: approvedRecipes,
      sources: projectedSources,
    };

    return {
      catalogRevision: computeCatalogBundleRevision(bundle),
      manifest: {
        manifestId: 'pub-manifest-v1',
        publishedAt: latestPublishedAt,
        approvedCount: approvedRecipes.length,
      },
      ...bundle,
      stepAnnotations: verifiedAnnotations,
    };
  }

  async getPublicRecipeById(recipeId: string): Promise<Recipe | null> {
    const catalog = await this.getPublicCatalog();
    return catalog.recipes.find((r) => r.id === recipeId) ?? null;
  }

  async getEditorialOverview(): Promise<{
    candidates: CandidateReadinessDto[];
    ingredients: Ingredient[];
    sources: Source[];
    auditLog: EditorialAuditRecord[];
    manifest: TrustedPublicationManifest;
  }> {
    const [ingRows, srcRows, recipeRows, pubRows, auditLog, manifest] = await Promise.all([
      this.repo.listIngredients(),
      this.repo.listSources(),
      this.repo.listRecipes(),
      this.repo.listPublicationEntries(),
      this.repo.listRecentAuditLogs(40),
      this.buildTrustedPublicationManifest(),
    ]);

    const ingIds = new Set(ingRows.map((i) => i.id));
    const srcIds = new Set(srcRows.map((s) => s.id));
    const pubByRecipeId = new Map(pubRows.map((p) => [p.recipeId, p.entry]));

    const candidates: CandidateReadinessDto[] = recipeRows.map((row) => {
      const r = row.recipe;
      const blockers: string[] = [];

      const validLinkedSources = r.sourceIds.filter((sid) => srcIds.has(sid));
      const hasValidSources = validLinkedSources.length > 0 && validLinkedSources.length === r.sourceIds.length;
      if (!hasValidSources) {
        blockers.push('Chưa gắn nguồn tham chiếu hợp lệ (sourceIds rỗng hoặc chưa tồn tại).');
      }

      const missingIngredientIds = r.ingredients
        .map((line) => line.ingredientId)
        .filter((id) => !ingIds.has(id));
      if (missingIngredientIds.length > 0) {
        blockers.push(`Thiếu nguyên liệu chuẩn: ${missingIngredientIds.join(', ')}`);
      }

      const draftValidation = validateRecipe(r);
      if (!draftValidation.ok) {
        blockers.push(...draftValidation.errors);
      }

      return {
        recipe: r,
        publicationEntry: pubByRecipeId.get(r.id) ?? null,
        hasValidSources,
        missingIngredientIds,
        readyForReview: blockers.length === 0,
        blockers,
      };
    });

    return {
      candidates,
      ingredients: ingRows.map((i) => i.ingredient),
      sources: srcRows.map((s) => s.source),
      auditLog,
      manifest,
    };
  }

  async attachSourceToCandidate(
    recipeId: string,
    dto: AttachSourceRequestDto,
    actor = 'editorial-admin',
  ): Promise<{ recipe: Recipe; source: Source }> {
    const existing = await this.repo.getRecipeById(recipeId);
    if (!existing) {
      throw new ServiceDomainError(404, 'RECIPE_NOT_FOUND', `Không tìm thấy công thức '${recipeId}'.`);
    }
    if (existing.recipe.status === 'published') {
      throw new ServiceDomainError(
        409,
        'RECIPE_ALREADY_PUBLISHED',
        'Công thức đang xuất bản công khai; hãy thu hồi (revoke) trước khi thay đổi nguồn.',
      );
    }

    const nowIso = this.nowFn().toISOString();
    const candidateSource: Source = {
      schemaVersion: 1,
      id: dto.id,
      title: dto.title,
      url: dto.url,
      rightsStatus: dto.rightsStatus,
      rightsEvidence: dto.rightsEvidence,
      accessedAt: nowIso.slice(0, 10),
    };

    const sourceValidation = validateSource(candidateSource);
    if (!sourceValidation.ok) {
      throw new ServiceDomainError(
        422,
        'INVALID_SOURCE_CONTRACT',
        'Nguồn tham chiếu không vượt qua kiểm định schema v1.',
        sourceValidation.errors,
      );
    }

    const nextSourceIds = Array.from(new Set([...existing.recipe.sourceIds, candidateSource.id]));
    const updatedRecipe: Recipe = {
      ...existing.recipe,
      sourceIds: nextSourceIds,
    };

    const recipeValidation = validateRecipe(updatedRecipe);
    if (!recipeValidation.ok) {
      throw new ServiceDomainError(
        422,
        'INVALID_RECIPE_CONTRACT',
        'Công thức sau khi gắn nguồn không hợp lệ.',
        recipeValidation.errors,
      );
    }

    const updatedDigest = sha256RecipeDigest(recipeValidation.value);
    await this.repo.attachSourceTransaction({
      source: sourceValidation.value,
      updatedRecipe: recipeValidation.value,
      updatedDigest,
      actor,
      nowIso,
    });

    return {
      recipe: recipeValidation.value,
      source: sourceValidation.value,
    };
  }

  async publishCandidateRecipe(dto: PublishRecipeRequestDto): Promise<{
    recipe: Recipe;
    publicationEntry: PublicationEntry;
    catalogRevision: string;
  }> {
    const [existingRecipe, allIngredients, allSources] = await Promise.all([
      this.repo.getRecipeById(dto.recipeId),
      this.repo.listIngredients(),
      this.repo.listSources(),
    ]);

    if (!existingRecipe) {
      throw new ServiceDomainError(
        404,
        'RECIPE_NOT_FOUND',
        `Không tìm thấy công thức ứng viên '${dto.recipeId}'.`,
      );
    }

    const ingMap = new Map(allIngredients.map((i) => [i.id, i]));
    const srcMap = new Map(allSources.map((s) => [s.id, s]));

    if (existingRecipe.recipe.sourceIds.length === 0) {
      throw new ServiceDomainError(
        422,
        'MISSING_PROVENANCE_SOURCE',
        `Công thức '${dto.recipeId}' chưa có nguồn tham chiếu. Vui lòng gắn ít nhất 1 nguồn hợp lệ trước khi xuất bản.`,
      );
    }

    const missingSources = existingRecipe.recipe.sourceIds.filter((sid) => !srcMap.has(sid));
    if (missingSources.length > 0) {
      throw new ServiceDomainError(
        422,
        'ORPHAN_SOURCE_REFERENCE',
        `Nguồn tham chiếu không tồn tại trong kho nguồn: ${missingSources.join(', ')}`,
      );
    }

    const missingIngredients = existingRecipe.recipe.ingredients
      .map((line) => line.ingredientId)
      .filter((id) => !ingMap.has(id));
    if (missingIngredients.length > 0) {
      throw new ServiceDomainError(
        422,
        'ORPHAN_INGREDIENT_REFERENCE',
        `Nguyên liệu không tồn tại trong danh mục chuẩn: ${missingIngredients.join(', ')}`,
      );
    }

    const nowIso = this.nowFn().toISOString();
    const reviewDateYmd = nowIso.slice(0, 10);

    const publishedRecipeCandidate: Recipe = {
      ...existingRecipe.recipe,
      status: 'published',
      reviewedBy: dto.reviewer,
      reviewedAt: reviewDateYmd,
      safetyReview: {
        reviewedBy: dto.reviewer,
        reviewedAt: reviewDateYmd,
      },
    };

    const recipeCheck = validateRecipe(publishedRecipeCandidate);
    if (!recipeCheck.ok) {
      throw new ServiceDomainError(
        422,
        'RECIPE_PUBLICATION_CONTRACT_FAILED',
        'Công thức không đạt chuẩn hợp đồng xuất bản v1.',
        recipeCheck.errors,
      );
    }

    const publishedRecipe = recipeCheck.value;
    const recipeDigest = sha256RecipeDigest(publishedRecipe);
    const sourceVariantIds =
      dto.sourceVariantIds && dto.sourceVariantIds.length > 0
        ? dto.sourceVariantIds
        : [...publishedRecipe.sourceIds];

    const publicationEntry: PublicationEntry = {
      manifestVersion: 1,
      recipeId: publishedRecipe.id,
      recipeContentDigest: recipeDigest,
      sourceVariantIds,
      qa: {
        reviewer: dto.reviewer,
        reviewedAt: nowIso,
        evidenceRefs: dto.qaEvidenceRefs,
        decision: 'approved',
        safetyCheck: {
          temperatureVerified: dto.safetyCheck.temperatureVerified,
          allergenClearanceVerified: dto.safetyCheck.allergenClearanceVerified,
          servingProtocolCompliant: dto.safetyCheck.servingProtocolCompliant,
          measurementPolicyCompliant: dto.safetyCheck.measurementPolicyCompliant,
        },
      },
      rights: {
        recipeText: 'approved',
        images: dto.rights.images,
        license: dto.rights.license,
        ...(dto.rights.attributionNotice
          ? { attributionNotice: dto.rights.attributionNotice }
          : {}),
        evidenceRefs: dto.rights.evidenceRefs,
      },
      ownerApproval: {
        approvedBy: dto.ownerApproval.approvedBy,
        approvedAt: nowIso,
        evidenceRef: dto.ownerApproval.evidenceRef,
      },
      revoked: false,
    };

    // Pre-validate that resulting manifest stays 100% compliant with PublicationManifest v1
    const existingPubs = await this.repo.listPublicationEntries();
    const simulatedEntries = [
      ...existingPubs.filter((e) => e.recipeId !== publishedRecipe.id).map((e) => e.entry),
      publicationEntry,
    ];
    const simulatedManifest: TrustedPublicationManifest = {
      schemaVersion: 1,
      manifestId: 'pub-manifest-v1',
      publishedAt: nowIso,
      approvedCount: simulatedEntries.filter((e) => !e.revoked).length,
      entries: simulatedEntries,
    };

    const manifestCheck = validatePublicationManifest(simulatedManifest);
    if (!manifestCheck.ok) {
      throw new ServiceDomainError(
        422,
        'MANIFEST_VALIDATION_FAILED',
        'Bản ghi xuất bản không đạt chuẩn TrustedPublicationManifest v1.',
        manifestCheck.errors,
      );
    }

    const promoteIngredientIds = Array.from(
      new Set(publishedRecipe.ingredients.map((line) => line.ingredientId)),
    );
    const promoteSourceIds = [...publishedRecipe.sourceIds];

    await this.repo.publishRecipeTransaction({
      publishedRecipe,
      recipeDigest,
      publicationEntry,
      promoteIngredientIds,
      promoteSourceIds,
      actor: dto.ownerApproval.approvedBy,
      nowIso,
    });

    const updatedPublicCatalog = await this.getPublicCatalog();
    return {
      recipe: publishedRecipe,
      publicationEntry,
      catalogRevision: updatedPublicCatalog.catalogRevision,
    };
  }

  async revokePublishedRecipe(dto: RevokeRecipeRequestDto): Promise<{
    recipe: Recipe;
    publicationEntry: PublicationEntry;
    catalogRevision: string;
  }> {
    const [existingRecipe, pubEntries] = await Promise.all([
      this.repo.getRecipeById(dto.recipeId),
      this.repo.listPublicationEntries(),
    ]);

    if (!existingRecipe) {
      throw new ServiceDomainError(
        404,
        'RECIPE_NOT_FOUND',
        `Không tìm thấy công thức '${dto.recipeId}'.`,
      );
    }

    const existingPub = pubEntries.find((p) => p.recipeId === dto.recipeId);
    if (!existingPub || existingPub.revoked) {
      throw new ServiceDomainError(
        409,
        'RECIPE_NOT_PUBLISHED',
        `Công thức '${dto.recipeId}' hiện không ở trạng thái đang xuất bản.`,
      );
    }

    const nowIso = this.nowFn().toISOString();
    const revertedRecipe: Recipe = {
      ...existingRecipe.recipe,
      status: 'draft',
      reviewedBy: null,
      reviewedAt: null,
      safetyReview: null,
    };

    const recipeCheck = validateRecipe(revertedRecipe);
    if (!recipeCheck.ok) {
      throw new ServiceDomainError(
        422,
        'REVERT_VALIDATION_FAILED',
        'Không thể chuyển công thức về trạng thái draft hợp lệ.',
        recipeCheck.errors,
      );
    }

    const revokedEntry: PublicationEntry = {
      ...existingPub.entry,
      revoked: true,
      revokedAt: nowIso,
      revocationReason: dto.reason,
    };

    await this.repo.revokeRecipeTransaction({
      revertedRecipe: recipeCheck.value,
      revertedDigest: sha256RecipeDigest(recipeCheck.value),
      revokedEntry,
      actor: dto.actor,
      reason: dto.reason,
      nowIso,
    });

    const updatedPublicCatalog = await this.getPublicCatalog();
    return {
      recipe: recipeCheck.value,
      publicationEntry: revokedEntry,
      catalogRevision: updatedPublicCatalog.catalogRevision,
    };
  }

  async buildTrustedPublicationManifest(): Promise<TrustedPublicationManifest> {
    const pubEntries = await this.repo.listPublicationEntries();
    const entries = pubEntries.map((p) => p.entry);
    const activeEntries = entries.filter((e) => !e.revoked);
    const latestTimestamp =
      pubEntries.length > 0
        ? pubEntries.reduce(
            (acc, cur) => (cur.publishedAt > acc ? cur.publishedAt : acc),
            pubEntries[0]!.publishedAt,
          )
        : '2026-09-27T00:00:00Z';

    const manifest: TrustedPublicationManifest = {
      schemaVersion: 1,
      manifestId: 'pub-manifest-v1',
      publishedAt: latestTimestamp,
      approvedCount: activeEntries.length,
      entries,
    };

    const checked = validatePublicationManifest(manifest);
    if (!checked.ok) {
      throw new ServiceDomainError(
        422,
        'CORRUPT_MANIFEST_STATE',
        'Trạng thái publication manifest không hợp lệ.',
        checked.errors,
      );
    }

    return checked.value;
  }
}
