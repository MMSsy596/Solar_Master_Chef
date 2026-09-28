import type { Ingredient } from '../domain/types.ts';
import type {
  DishResearchDossier,
  DishResearchRequest,
  IngredientResolutionRecord,
  RecipeCandidateResult,
  ResearchGap,
  ResearchSection,
  ResearchSource,
  SourceDocument,
  ResearchClaim,
} from './types.ts';
import type { ResearchProviderRegistry, SourceMetadataProvider } from './providers/types.ts';
import { normalizeDishQuery } from './normalizeDishQuery.ts';
import { planResearchQueries } from './queryPlanner.ts';
import { dedupeSources, canonicalizeUrl, extractDomain, generateDeterministicSourceId } from './sourceDedupe.ts';
import { SourceRegistry } from './sourceRegistry.ts';
import { ClaimGraph } from './claimGraph.ts';
import { detectConflicts } from './conflictDetector.ts';
import { clusterVariants, type RawVariantCandidate } from './variantCluster.ts';
import { resolveIngredient } from './ingredientResolver.ts';
import { buildResearchDossier } from './dossierBuilder.ts';
import { buildRecipeCandidate } from './recipeCandidateBuilder.ts';
import { defaultIngredients } from '../data/defaultCatalog.ts';
import {
  type ClaimExtractionProvider,
  DeterministicClaimExtractor,
  StructuredManualClaimExtractor,
  StructuredAiClaimExtractor,
} from './claimExtractor.ts';

export interface ResearchBudget {
  maxSources?: number;
  maxVariants?: number;
  maxAiCalls?: number;
  maxSourceBytes?: number;
}

export interface ResearchPipelineParams {
  request: DishResearchRequest;
  providerRegistry: ResearchProviderRegistry;
  catalogIngredients?: Ingredient[];
  claimExtractor?: ClaimExtractionProvider;
  structuredClaimsByUrl?: Map<string, ResearchClaim[]>;
  budget?: ResearchBudget;
}

export interface ResearchPipelineResult {
  dossier: DishResearchDossier;
  primaryRecipeCandidate: RecipeCandidateResult;
}

export function truncateUtf8(str: string, maxBytes: number): { text: string; truncated: boolean } {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(str);
  if (bytes.length <= maxBytes) {
    return { text: str, truncated: false };
  }
  const slice = bytes.slice(0, maxBytes);
  const decoder = new TextDecoder('utf-8', { fatal: false });
  let decoded = decoder.decode(slice);
  decoded = decoded.replace(/\uFFFD+$/, '');
  return { text: decoded, truncated: true };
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
  const deduped = dedupeSources(rawSearchResults, { maxPerDomain: 2 });

  // 4. Source Fetching & Registration (enforce maxSources budget)
  const metaProvider =
    providerRegistry.sourceMetadata ??
    ('getSourceMetadata' in providerRegistry.sourceFetch
      ? (providerRegistry.sourceFetch as unknown as SourceMetadataProvider)
      : undefined);

  const maxSources = Math.min(request.sourcePolicy.maxSources, params.budget?.maxSources ?? 10);
  const registry = new SourceRegistry();
  const fetchedSources: ResearchSource[] = [];
  const fetchedSourceDocs: Array<{ source: ResearchSource; doc: SourceDocument }> = [];

  for (const item of deduped.slice(0, maxSources)) {
    try {
      const doc = await providerRegistry.sourceFetch.fetchSource(item.url);
      const canonical = canonicalizeUrl(item.url);
      const sourceId = generateDeterministicSourceId(canonical);

      // Check maxSourceBytes budget as one shared UTF-8 extraction-payload budget (BUDGET-R03..R06)
      const maxSourceBytes = params.budget?.maxSourceBytes;
      if (maxSourceBytes !== undefined && maxSourceBytes >= 0) {
        const encoder = new TextEncoder();
        let isTruncated = false;

        // 1. textContent consumes first
        const textRes = truncateUtf8(doc.textContent, maxSourceBytes);
        if (textRes.truncated) {
          doc.textContent = textRes.text;
          isTruncated = true;
        }

        const textBytesUsed = encoder.encode(doc.textContent).length;
        const remainingBytesForExcerpts = Math.max(0, maxSourceBytes - textBytesUsed);

        // 2. excerpts consume only remaining bytes cumulatively
        const originalExcerptCount = doc.excerpts.length;
        const cappedExcerpts: string[] = [];
        let excerptBytesUsed = 0;
        for (const ex of doc.excerpts) {
          const exByteLen = encoder.encode(ex).length;
          if (excerptBytesUsed + exByteLen <= remainingBytesForExcerpts) {
            cappedExcerpts.push(ex);
            excerptBytesUsed += exByteLen;
          } else {
            isTruncated = true;
            const available = remainingBytesForExcerpts - excerptBytesUsed;
            if (available > 0) {
              const exRes = truncateUtf8(ex, available);
              if (exRes.text.length > 0) {
                cappedExcerpts.push(exRes.text);
                excerptBytesUsed += encoder.encode(exRes.text).length;
              }
            }
            break;
          }
        }

        if (originalExcerptCount !== cappedExcerpts.length || isTruncated || doc.truncated) {
          doc.excerpts = cappedExcerpts;
          doc.truncated = true;
        }
      }

      // Preserve source metadata end-to-end (META-R01..R04, SEM-R06..R09)
      const meta = metaProvider?.getSourceMetadata(item.url) ?? metaProvider?.getSourceMetadata(canonical);
      const sourceKind = meta?.sourceKind ?? 'unknown';
      const publisher = meta?.publisher ?? extractDomain(canonical);
      const author = meta?.author ?? null;
      const rightsStatus = meta?.rightsStatus ?? 'unknown';
      const license = meta?.license ?? null;

      const researchSource: ResearchSource = {
        sourceId,
        canonicalUrl: canonical,
        originalUrl: item.url,
        title: item.title || doc.title || 'Nguồn món ăn',
        publisher,
        author,
        sourceKind,
        language: 'vi',
        accessedAt: doc.fetchedAt || new Date().toISOString(),
        rights: {
          status: rightsStatus,
          license,
          evidence: meta?.evidence ?? null,
        },
        extraction: {
          textAvailable: doc.textContent.length > 0,
          excerptCount: doc.excerpts.length,
          truncated: doc.truncated,
        },
      };

      registry.register(researchSource);
      fetchedSources.push(researchSource);
      fetchedSourceDocs.push({ source: researchSource, doc });
    } catch {
      // One failed fetch does not fail the entire job
    }
  }

  // 5. Select Claim Extractor
  let extractor: ClaimExtractionProvider = params.claimExtractor ?? new DeterministicClaimExtractor();
  if (!params.claimExtractor && providerRegistry.structuredAi) {
    extractor = new StructuredAiClaimExtractor(providerRegistry.structuredAi);
  }

  // Claim Graph & Source-Scoped Extraction
  const claimGraph = new ClaimGraph();

  // Canonical dish name claim
  claimGraph.addClaim<string>({
    claimId: `claim-dish-name-${normalized.slug}`,
    subject: 'dish',
    path: 'canonicalNameVi',
    value: normalized.displayQuery,
    sourceRefs: fetchedSources.map((s) => ({ sourceId: s.sourceId })),
    confidence: fetchedSources.length > 1 ? 'multi-source' : 'single-source',
    status: 'supported',
  });

  const manualClaimExtractor = new StructuredManualClaimExtractor();
  const deterministicFallbackExtractor = new DeterministicClaimExtractor();
  let aiCallsCount = 0;
  let budgetExhausted = false;
  const maxAiCalls = params.budget?.maxAiCalls;

  // Extract source claims from each fetched document
  for (const { source, doc } of fetchedSourceDocs) {
    const meta = metaProvider?.getSourceMetadata(source.originalUrl) ?? metaProvider?.getSourceMetadata(source.canonicalUrl);
    const customStructured =
      params.structuredClaimsByUrl?.get(source.canonicalUrl) ??
      params.structuredClaimsByUrl?.get(source.originalUrl) ??
      meta?.structuredClaims;

    if (customStructured && customStructured.length > 0) {
      // Wire structured claims directly into pipeline (MAN-R01)
      const extractRes = await manualClaimExtractor.extract({
        source,
        document: doc,
        request,
        structuredClaims: customStructured,
      });
      for (const c of extractRes.claims) {
        claimGraph.addClaim(c);
      }
    } else {
      let activeExtractor = extractor;
      if (activeExtractor instanceof StructuredAiClaimExtractor) {
        if (maxAiCalls !== undefined && aiCallsCount >= maxAiCalls) {
          budgetExhausted = true;
          activeExtractor = deterministicFallbackExtractor;
        } else {
          aiCallsCount++;
        }
      }

      const extractRes = await activeExtractor.extract({
        source,
        document: doc,
        request,
      });
      for (const c of extractRes.claims) {
        claimGraph.addClaim(c);
      }
    }
  }

  // 6. Conflict Detection across all extracted claims
  const conflicts = detectConflicts(claimGraph);

  // 7. Variant Synthesis from Extracted Claims
  const rawVariantCandidates: RawVariantCandidate[] = [];

  if (fetchedSources.length > 0) {
    const primarySourceIds = fetchedSources.map((s) => s.sourceId);

    // Servings: strictly derived from claims. Missing servings => null. Conflicting => null.
    let resolvedServings: number | null = null;
    const servingsClaims = claimGraph.getClaimsByPath('servings', 'servings');
    if (servingsClaims.length > 0) {
      const distinctServings = Array.from(new Set(servingsClaims.map((c) => c.value as number)));
      if (distinctServings.length === 1) {
        resolvedServings = distinctServings[0];
      }
      // If distinctServings.length > 1, conflict is detected and resolvedServings remains null!
    }

    // Ingredients: derived from ingredient claims
    const allClaims = claimGraph.getAllClaims();
    const ingClaims = allClaims.filter((c) => c.path.startsWith('ingredient:'));

    // Group ingredient claims by ingredient path (e.g. 'ingredient:egg-chicken-raw:quantity')
    const ingClaimsByPath = new Map<string, ResearchClaim[]>();
    for (const ic of ingClaims) {
      const list = ingClaimsByPath.get(ic.path) ?? [];
      list.push(ic);
      ingClaimsByPath.set(ic.path, list);
    }

    const parsedIngs = [];
    for (const [path, claimsForIng] of ingClaimsByPath.entries()) {
      const match = path.match(/^ingredient:([^:]+):quantity$/);
      if (!match) continue;
      const ingSlug = match[1];

      // Determine ingredient display name & role
      let rawName = ingSlug;
      let role: 'main' | 'secondary' | 'seasoning' | 'garnish' | 'unknown' = 'unknown';
      let unit = 'g';

      if (ingSlug === 'egg-chicken-raw' || ingSlug === 'egg') {
        rawName = 'Trứng gà';
        unit = 'piece';
      } else if (ingSlug === 'fish-sauce') {
        rawName = 'Nước mắm';
        unit = 'ml';
      } else if (ingSlug === 'cooking-oil' || ingSlug === 'oil') {
        rawName = 'Dầu ăn';
        unit = 'ml';
      } else if (ingSlug === 'green-onion') {
        rawName = 'Hành lá';
        unit = 'g';
      } else if (ingSlug === 'black-pepper' || ingSlug === 'pepper') {
        rawName = 'Hạt tiêu';
        unit = 'g';
      }

      // Explicit name & unit claims if present (for arbitrary dish)
      const nameClaim = allClaims.find((c) => c.path === `ingredient:${ingSlug}:nameVi`);
      if (nameClaim && typeof nameClaim.value === 'string') {
        rawName = nameClaim.value;
      }
      const unitClaim = allClaims.find((c) => c.path === `ingredient:${ingSlug}:unit`);
      if (unitClaim && typeof unitClaim.value === 'string') {
        unit = unitClaim.value;
      }

      // Check role claims if any exist (do not infer without evidence)
      const roleClaim = allClaims.find(
        (c) =>
          c.path === `ingredient:${ingSlug}:role` &&
          (c.value === 'main' || c.value === 'secondary' || c.value === 'seasoning' || c.value === 'garnish'),
      );
      if (roleClaim) {
        role = roleClaim.value as 'main' | 'secondary' | 'seasoning' | 'garnish';
      }

      // Check required claims if any exist (do not infer without evidence)
      let required: boolean | 'unknown' = 'unknown';
      const reqClaim = allClaims.find((c) => c.path === `ingredient:${ingSlug}:required`);
      if (reqClaim && typeof reqClaim.value === 'boolean') {
        required = reqClaim.value;
      }

      // Check conflict for this ingredient
      const distinctVals = Array.from(new Set(claimsForIng.map((c) => c.value as number)));
      const hasConflict = distinctVals.length > 1 || conflicts.some((conf) => conf.path === path || conf.path.includes(ingSlug));
      const sourceRefsForIng = Array.from(new Set(claimsForIng.flatMap((c) => c.sourceRefs.map((r) => r.sourceId))));

      let finalNormalizedVal: number | null = null;
      let rawValueStr = 'Chưa xác định';

      if (!hasConflict && claimsForIng.length > 0) {
        finalNormalizedVal = claimsForIng[0].value as number;
        rawValueStr = String(finalNormalizedVal);
      } else if (hasConflict) {
        rawValueStr = 'Bất đồng giữa các nguồn';
        finalNormalizedVal = null; // Do not guess or average!
      }

      const resIng = resolveIngredient(rawName, catalogIngredients);

      parsedIngs.push({
        rawText: `${rawValueStr} ${unit} ${rawName}`,
        nameVi: rawName,
        quantity: {
          rawValue: rawValueStr,
          normalizedValue: finalNormalizedVal,
          unit,
        },
        role,
        required,
        resolvedIngredientId: resIng.kind === 'resolved' ? resIng.ingredientId : null,
        sourceRefs: sourceRefsForIng,
      });
    }

    // Equipment from equipment claims
    const eqClaims = allClaims.filter((c) => c.path.startsWith('equipment:'));
    const equipment = Array.from(new Set(eqClaims.map((c) => String(c.value))));

    // Cook minutes from claim
    const cookClaims = claimGraph.getClaimsByPath('timing', 'cookMinutes');
    const cookMinutes = cookClaims.length > 0 ? (cookClaims[0].value as number) : null;

    // Safety notes strictly from safety claims
    const safetyClaims = allClaims.filter((c) => c.path.startsWith('safety:'));
    const safetyNotes = Array.from(new Set(safetyClaims.map((c) => String(c.value))));

    // Outcomes strictly from outcome claims
    const outcomeClaims = allClaims.filter((c) => c.path.startsWith('outcome:'));
    const appearanceOutcomes = Array.from(
      new Set(outcomeClaims.filter((c) => c.path.includes('vang')).map((c) => String(c.value))),
    );
    const textureOutcomes = Array.from(
      new Set(outcomeClaims.filter((c) => c.path.includes('mem') || c.path.includes('xop')).map((c) => String(c.value))),
    );
    const aromaOutcomes = Array.from(
      new Set(outcomeClaims.filter((c) => c.path.includes('thom')).map((c) => String(c.value))),
    );

    // Meal types: strictly derived from claims. Without evidence => []
    const mealTypeClaims = allClaims.filter(
      (c) => c.path === 'mealTypes' || c.path.startsWith('mealType:'),
    );
    const mealTypes: string[] = Array.from(
      new Set(mealTypeClaims.flatMap((c) => (Array.isArray(c.value) ? c.value : [String(c.value)]))),
    );

    rawVariantCandidates.push({
      nameVi: normalized.displayQuery,
      sourceRefs: primarySourceIds,
      mealTypes,
      servings: resolvedServings,
      ingredients: parsedIngs,
      equipment,
      prepMinutes: null,
      cookMinutes,
      steps: [], // No hardcoded steps!
      outcome: {
        appearance: appearanceOutcomes,
        texture: textureOutcomes,
        aroma: aromaOutcomes,
        donenessCues: [],
        servingNotes: [],
      },
      safety: safetyNotes,
      nutrition: {
        calories: null,
      },
    });
  }

  const variants = clusterVariants(
    normalized.slug,
    rawVariantCandidates,
    params.budget?.maxVariants ?? request.variantPolicy.maxVariants,
  );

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

  // 9. Build Sections (Strictly Evidence-Based)
  const hasOfficialSafety = fetchedSources.some((s) => s.sourceKind === 'official-safety');
  const safetyClaims = claimGraph.getAllClaims().filter((c) => c.path.startsWith('safety:'));
  const safetySection: ResearchSection = {
    status: hasOfficialSafety && safetyClaims.length > 0 ? 'sourced' : 'unknown',
    summaryVi:
      hasOfficialSafety && safetyClaims.length > 0
        ? 'Có nguồn an toàn thực phẩm chính thức'
        : 'Chưa có tài liệu an toàn thực phẩm chuyên biệt',
    items: safetyClaims.map((c) => String(c.value)),
    sourceRefs: hasOfficialSafety
      ? fetchedSources.filter((s) => s.sourceKind === 'official-safety').map((s) => s.sourceId)
      : [],
  };

  const nutritionSection: ResearchSection = {
    status: 'unknown',
    summaryVi: 'Chưa có dữ liệu phân tích dinh dưỡng có bằng chứng',
    items: [],
    sourceRefs: [],
  };

  // Truthful rights section status mapping (RIGHTS-R01..R04)
  let rightsStatus: 'unknown' | 'partial' | 'sourced' = 'unknown';
  let rightsSummaryVi = 'Chưa xác định quyền tái sử dụng nội dung nguồn.';

  if (fetchedSources.length > 0) {
    const statuses = fetchedSources.map((s) => s.rights.status);
    const allUnknown = statuses.every((st) => st === 'unknown');
    const allSourced = statuses.every(
      (st, idx) =>
        (st === 'open-license' || st === 'permission-granted' || st === 'public-domain') &&
        Boolean(fetchedSources[idx].rights.license || fetchedSources[idx].rights.evidence),
    );

    if (allUnknown) {
      rightsStatus = 'unknown';
      rightsSummaryVi = 'Chưa xác định quyền tái sử dụng nội dung nguồn.';
    } else if (allSourced) {
      rightsStatus = 'sourced';
      rightsSummaryVi = 'Có bằng chứng quyền sử dụng/giấy phép đã ghi nhận cho các nguồn liên quan.';
    } else {
      rightsStatus = 'partial';
      rightsSummaryVi = 'Đã ghi nhận metadata quyền nguồn; chưa đủ bằng chứng cấp quyền tái sử dụng công khai.';
    }
  }

  const rightsSection: ResearchSection = {
    status: rightsStatus,
    summaryVi: rightsSummaryVi,
    items: fetchedSources.map(
      (s) => `${s.publisher || s.canonicalUrl}: ${s.rights.status}${s.rights.license ? ` (${s.rights.license})` : ''}`,
    ),
    sourceRefs: fetchedSources.map((s) => s.sourceId),
  };

  // 10. Gaps Identification
  const gaps: ResearchGap[] = [];
  if (variants.length === 0) {
    gaps.push({
      gapId: 'gap-no-variants',
      field: 'variants',
      description: 'Không thể tạo biến thể món ăn nào từ các nguồn đã thu thập.',
      impact: 'blocking',
    });
  }

  for (const v of variants) {
    if (v.servings.value === null) {
      gaps.push({
        gapId: `gap-servings-${v.variantId}`,
        field: 'servings',
        description: `Biến thể '${v.nameVi}' chưa xác định được khẩu phần chuẩn từ tài liệu nghiên cứu.`,
        impact: 'blocking',
      });
    }
  }

  if (budgetExhausted) {
    gaps.push({
      gapId: 'gap-budget-exhausted',
      field: 'budget',
      description: 'Hạn mức cuộc gọi AI (maxAiCalls) đã đạt ngưỡng, chuyển sang trích xuất đơn giản hóa.',
      impact: 'warning',
    });
  }

  // 11. Build Research Dossier
  const dossier = buildResearchDossier({
    request,
    dish: {
      canonicalNameVi: normalized.displayQuery,
      aliases: [],
    },
    sources: fetchedSources,
    variants,
    conflicts,
    unresolved: gaps,
    ingredientResolution,
    safety: safetySection,
    nutrition: nutritionSection,
    rights: rightsSection,
    providerInfo: [providerRegistry.search.name, providerRegistry.sourceFetch.name],
    statusOverride: budgetExhausted ? 'partial' : undefined,
  });

  // 12. Build Primary Recipe Candidate
  let primaryRecipeCandidate: RecipeCandidateResult;
  if (variants.length > 0) {
    primaryRecipeCandidate = buildRecipeCandidate(dossier, variants[0].variantId);
  } else {
    primaryRecipeCandidate = {
      ok: false,
      gaps: [
        {
          gapId: 'gap-no-variant-for-candidate',
          field: 'variants',
          description: 'Không có biến thể để tạo ứng viên công thức.',
          impact: 'blocking',
        },
      ],
    };
  }

  return {
    dossier,
    primaryRecipeCandidate,
  };
}
