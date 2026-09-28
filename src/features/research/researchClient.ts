import {
  type DishResearchRequest,
  type ManualSourcePack,
  type ResearchPipelineResult,
  MockSearchProvider,
  MockSourceFetchProvider,
  ManualProvider,
  normalizeDishQuery,
  runResearchPipeline,
  validateResearchSourcePack,
} from '../../research/index.ts';

export interface ResearchClientInput {
  dishName: string;
  servings?: number;
  provider: 'mock' | 'manual';
  manualPackJson?: string;
  includeNutrition?: boolean;
  includeSafety?: boolean;
}

export async function executeBrowserResearch(input: ResearchClientInput): Promise<ResearchPipelineResult> {
  const normalized = normalizeDishQuery(input.dishName);
  const requestId = `req-ui-${normalized.slug}-${Date.now().toString(36)}`;

  const request: DishResearchRequest = {
    schemaVersion: 1,
    requestId,
    query: normalized.displayQuery,
    locale: 'vi-VN',
    requestedServings: input.servings,
    variantPolicy: {
      mode: 'discover',
      maxVariants: 5,
    },
    sourcePolicy: {
      maxSources: 10,
      maxSourcesPerVariant: 3,
      preferredLanguages: ['vi'],
      allowedSourceKinds: ['recipe', 'official-safety', 'nutrition'],
    },
    include: {
      variants: true,
      nutrition: input.includeNutrition ?? false,
      safety: input.includeSafety ?? true,
      rights: true,
      outcome: true,
    },
  };

  let registry;

  if (input.provider === 'manual') {
    if (!input.manualPackJson?.trim()) {
      throw new Error('Vui lòng dán nội dung JSON của gói nguồn (ManualSourcePack).');
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(input.manualPackJson);
    } catch {
      throw new Error('Định dạng gói nguồn không phải JSON hợp lệ.');
    }
    const val = validateResearchSourcePack(parsed);
    if (!val.ok) {
      throw new Error(`Gói nguồn không hợp lệ: ${val.errors.join('; ')}`);
    }
    const manual = new ManualProvider(val.value as ManualSourcePack);
    registry = {
      search: manual,
      sourceFetch: manual,
      sourceMetadata: manual,
    };
    return await runResearchPipeline({
      request,
      providerRegistry: registry,
      structuredClaimsByUrl: manual.getStructuredClaimsMap(),
    });
  } else {
    registry = {
      search: new MockSearchProvider(),
      sourceFetch: new MockSourceFetchProvider(),
    };
  }

  return await runResearchPipeline({
    request,
    providerRegistry: registry,
  });
}
