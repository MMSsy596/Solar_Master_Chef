import type {
  DishResearchDossier,
  DishResearchRequest,
  DishVariantResearch,
  IngredientResolutionRecord,
  ResearchConflict,
  ResearchGap,
  ResearchQualityReport,
  ResearchSection,
  ResearchSource,
} from './types.ts';
import { computeQualityReport } from './qualityReport.ts';
import { slugifyVietnamese } from './normalizeDishQuery.ts';

export interface BuildDossierParams {
  request: DishResearchRequest;
  dish: {
    canonicalNameVi: string;
    aliases: string[];
  };
  sources: ResearchSource[];
  variants: DishVariantResearch[];
  conflicts: ResearchConflict[];
  unresolved: ResearchGap[];
  ingredientResolution: IngredientResolutionRecord[];
  safety: ResearchSection;
  nutrition: ResearchSection;
  rights: ResearchSection;
  providerInfo: string[];
  statusOverride?: DishResearchDossier['status'];
}

export function buildResearchDossier(params: BuildDossierParams): DishResearchDossier {
  const {
    request,
    dish,
    sources,
    variants,
    conflicts,
    unresolved,
    ingredientResolution,
    safety,
    nutrition,
    rights,
    providerInfo,
    statusOverride,
  } = params;

  const quality: ResearchQualityReport = computeQualityReport({
    sources,
    variants,
    conflicts,
    unresolved,
    safetyStatus: safety.status,
    nutritionStatus: nutrition.status,
  });

  let status: DishResearchDossier['status'];
  if (statusOverride) {
    status = statusOverride;
  } else if (quality.blockers.length > 0 || sources.length === 0 || variants.length === 0) {
    status = 'partial';
  } else if (conflicts.length > 0 || unresolved.length > 0) {
    status = 'needs_review';
  } else {
    status = 'researched';
  }

  const slug = slugifyVietnamese(dish.canonicalNameVi);
  const dossierId = `dossier-${slug}-${request.requestId}`;

  return {
    schemaVersion: 1,
    dossierId,
    request,
    dish,
    status,
    sources,
    variants,
    conflicts,
    unresolved,
    ingredientResolution,
    safety,
    nutrition,
    rights,
    quality,
    generatedAt: new Date().toISOString(),
    generator: {
      engineVersion: '0.1.0',
      providerInfo,
    },
  };
}
