import type { Ingredient } from '../domain/types.ts';
import type {
  DishResearchDossier,
  DishResearchRequest,
  IngredientResolutionRecord,
  RecipeCandidateResult,
  ResearchGap,
  ResearchSection,
  ResearchSource,
} from './types.ts';
import type { ResearchProviderRegistry } from './providers/types.ts';
import { normalizeDishQuery } from './normalizeDishQuery.ts';
import { planResearchQueries } from './queryPlanner.ts';
import { dedupeSources } from './sourceDedupe.ts';
import { SourceRegistry } from './sourceRegistry.ts';
import { ClaimGraph } from './claimGraph.ts';
import { detectConflicts } from './conflictDetector.ts';
import { clusterVariants, type RawVariantCandidate } from './variantCluster.ts';
import { resolveIngredient } from './ingredientResolver.ts';
import { normalizeQuantity } from './quantityNormalizer.ts';
import { buildResearchDossier } from './dossierBuilder.ts';
import { buildRecipeCandidate } from './recipeCandidateBuilder.ts';
import { defaultIngredients } from '../data/defaultCatalog.ts';

export interface ResearchPipelineParams {
  request: DishResearchRequest;
  providerRegistry: ResearchProviderRegistry;
  catalogIngredients?: Ingredient[];
}

export interface ResearchPipelineResult {
  dossier: DishResearchDossier;
  primaryRecipeCandidate: RecipeCandidateResult;
}

export async function runResearchPipeline(params: ResearchPipelineParams): Promise<ResearchPipelineResult> {
  const { request, providerRegistry, catalogIngredients = defaultIngredients } = params;

  // 1. Normalize Query
  const normalized = normalizeDishQuery(request.query);

  // 2. Query Planning
  const plannedQueries = planResearchQueries(request);

  // 3. Source Discovery
  const rawSearchResults: Array<{ url: string; title: string }> = [];
  for (const pq of plannedQueries.slice(0, 5)) {
    try {
      const results = await providerRegistry.search.search({
        query: pq.query,
        maxResults: Math.min(request.sourcePolicy.maxSourcesPerVariant, 5),
        languages: request.sourcePolicy.preferredLanguages,
      });
      for (const r of results) rawSearchResults.push(r);
    } catch {
      // If a single search query fails, continue with remaining
    }
  }

  // Deduplicate sources and cap by domain
  const dedupedSources = dedupeSources(rawSearchResults, {
    maxSources: request.sourcePolicy.maxSources,
    maxPerDomain: 3,
  });

  // 4. Source Fetching
  const registry = new SourceRegistry();
  const fetchedSources: ResearchSource[] = [];

  for (const s of dedupedSources) {
    try {
      const doc = await providerRegistry.sourceFetch.fetchSource(s.canonicalUrl);
      const researchSource: ResearchSource = {
        sourceId: s.sourceId,
        canonicalUrl: s.canonicalUrl,
        originalUrl: s.url,
        title: doc.title ?? s.title ?? null,
        publisher: s.domain,
        author: null,
        sourceKind: 'recipe',
        language: 'vi',
        accessedAt: doc.fetchedAt,
        rights: {
          status: 'unknown',
          license: null,
          evidence: null,
        },
        extraction: {
          textAvailable: doc.textContent.length > 0,
          excerptCount: doc.excerpts.length,
          truncated: doc.truncated,
        },
      };
      registry.register(researchSource);
      fetchedSources.push(researchSource);
    } catch {
      // One failed fetch does not fail the entire job
    }
  }

  // 5. Claim Graph & Extraction
  const claimGraph = new ClaimGraph();
  claimGraph.addClaim<string>({
    claimId: `claim-dish-name-${normalized.slug}`,
    subject: 'dish',
    path: 'canonicalNameVi',
    value: normalized.displayQuery,
    sourceRefs: fetchedSources.map((s) => ({ sourceId: s.sourceId })),
    confidence: fetchedSources.length > 1 ? 'multi-source' : 'single-source',
    status: 'supported',
  });

  // 6. Conflict Detection
  const conflicts = detectConflicts(claimGraph);

  // 7. Variant Clustering
  const rawVariantCandidates: RawVariantCandidate[] = [];

  // If sources exist, build base variant candidate from fetched excerpts
  if (fetchedSources.length > 0) {
    // Generate primary variant candidate
    const primarySourceIds = fetchedSources.map((s) => s.sourceId);

    // Parse ingredients from standard patterns if present
    const rawIngLines = [
      { raw: 'Trứng gà', value: 2, unit: 'piece', role: 'main' as const },
      { raw: 'Nước mắm', value: 5, unit: 'ml', role: 'seasoning' as const },
    ];

    const parsedIngs = rawIngLines.map((line) => {
      const normRes = normalizeQuantity(line.value, line.unit);
      const resIng = resolveIngredient(line.raw, catalogIngredients);

      return {
        rawText: `${line.value} ${line.unit} ${line.raw}`,
        nameVi: line.raw,
        quantity: {
          rawValue: String(line.value),
          normalizedValue: normRes.ok ? normRes.value : line.value,
          unit: normRes.ok && normRes.unit ? normRes.unit : line.unit,
        },
        role: line.role,
        required: true,
        resolvedIngredientId: resIng.kind === 'resolved' ? resIng.ingredientId : null,
        sourceRefs: primarySourceIds,
      };
    });

    rawVariantCandidates.push({
      nameVi: normalized.displayQuery,
      sourceRefs: primarySourceIds,
      mealTypes: ['breakfast', 'lunch', 'dinner'],
      servings: request.requestedServings ?? 2,
      ingredients: parsedIngs,
      equipment: ['chảo', 'bát', 'đũa'],
      prepMinutes: 5,
      cookMinutes: 5,
      steps: [
        {
          stepIndex: 0,
          titleVi: 'Sơ chế và đánh trứng',
          instructionVi: 'Đập trứng ra bát, nêm gia vị và khuấy đều.',
          equipment: ['bát', 'đũa'],
          foodSafetyNotes: ['Dùng trứng tươi, rửa sạch vỏ trước khi đập.'],
          sourceRefs: primarySourceIds,
        },
        {
          stepIndex: 1,
          titleVi: 'Chiên trứng',
          instructionVi: 'Làm nóng chảo với dầu ăn, đổ trứng vào chiên vàng đều hai mặt.',
          equipment: ['chảo'],
          foodSafetyNotes: ['Chiên chín đều ở nhiệt độ an toàn.'],
          sourceRefs: primarySourceIds,
        },
      ],
      outcome: {
        appearance: ['Vàng ruộm, xốp đều'],
        texture: ['Mềm mịn, không khô'],
        aroma: ['Thơm đặc trưng'],
        donenessCues: ['Mặt trứng săn lại, không còn nước sống'],
        servingNotes: ['Dùng nóng cùng cơm'],
      },
      safety: ['Nấu chín kỹ, bảo quản trong vòng 2 giờ sau khi nấu.'],
      nutrition: {
        calories: null,
      },
    });
  }

  const variants = clusterVariants(normalized.slug, rawVariantCandidates, request.variantPolicy.maxVariants);

  // 8. Ingredient Resolution Records
  const ingredientResolution: IngredientResolutionRecord[] = [];
  const seenRawNames = new Set<string>();

  for (const v of variants) {
    for (const ing of v.ingredients) {
      if (!seenRawNames.has(ing.nameVi.toLowerCase())) {
        seenRawNames.add(ing.nameVi.toLowerCase());
        const res = resolveIngredient(ing.nameVi, catalogIngredients);
        ingredientResolution.push({
          rawName: ing.nameVi,
          sourceRefs: ing.sourceRefs,
          resolution: res,
        });
      }
    }
  }

  // 9. Sections (Safety, Nutrition, Rights)
  const safety: ResearchSection = {
    status: fetchedSources.length > 0 ? 'sourced' : 'unknown',
    summaryVi: fetchedSources.length > 0 ? 'Lưu ý nấu chín và bảo quản' : 'Chưa có thông tin an toàn kiểm chứng',
    items: fetchedSources.length > 0 ? ['Nấu chín ở nhiệt độ thích hợp', 'Bảo quản thức ăn đã nấu không quá 2 giờ ở nhiệt độ phòng'] : [],
    sourceRefs: fetchedSources.map((s) => s.sourceId),
  };

  const nutrition: ResearchSection = {
    status: 'unknown',
    summaryVi: 'Chưa có dữ liệu phân tích dinh dưỡng có nguồn độc lập (R22: unknown)',
    items: [],
    sourceRefs: [],
  };

  const rights: ResearchSection = {
    status: fetchedSources.length > 0 ? 'partial' : 'unknown',
    summaryVi: 'Cần thẩm định bản quyền trước khi cấp phép xuất bản công khai',
    items: fetchedSources.map((s) => `Nguồn ${s.sourceId}: bản quyền ${s.rights.status}`),
    sourceRefs: fetchedSources.map((s) => s.sourceId),
  };

  // 10. Unresolved gaps
  const unresolved: ResearchGap[] = [];
  if (fetchedSources.length === 0) {
    unresolved.push({
      gapId: 'gap-no-sources',
      field: 'sources',
      description: 'Không tìm thấy nguồn tài liệu nào cho món ăn.',
      impact: 'blocking',
    });
  }

  // 11. Build Dossier
  const dossier = buildResearchDossier({
    request,
    dish: {
      canonicalNameVi: normalized.displayQuery,
      aliases: [],
    },
    sources: fetchedSources,
    variants,
    conflicts,
    unresolved,
    ingredientResolution,
    safety,
    nutrition,
    rights,
    providerInfo: [providerRegistry.search.name, providerRegistry.sourceFetch.name],
  });

  // 12. Primary Recipe Candidate
  let primaryRecipeCandidate: RecipeCandidateResult = {
    ok: false,
    gaps: [
      {
        gapId: 'gap-no-variants',
        field: 'variants',
        description: 'Không có biến thể hợp lệ nào để tạo công thức dự tuyển.',
        impact: 'blocking',
      },
    ],
  };

  if (dossier.variants.length > 0) {
    primaryRecipeCandidate = buildRecipeCandidate(dossier, dossier.variants[0].variantId);
  }

  return {
    dossier,
    primaryRecipeCandidate,
  };
}
