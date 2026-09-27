import type {
  DishVariantResearch,
  ResearchConflict,
  ResearchGap,
  ResearchQualityReport,
  ResearchSource,
} from './types.ts';

export function computeQualityReport(params: {
  sources: ResearchSource[];
  variants: DishVariantResearch[];
  conflicts: ResearchConflict[];
  unresolved: ResearchGap[];
  safetyStatus: 'sourced' | 'partial' | 'unknown';
  nutritionStatus: 'sourced' | 'partial' | 'unknown';
}): ResearchQualityReport {
  const { sources, variants, conflicts, unresolved, safetyStatus, nutritionStatus } = params;

  const sourceCount = sources.length;
  const domains = new Set(sources.map((s) => new URL(s.canonicalUrl).hostname));
  const independentDomainCount = domains.size;

  const identityScore = variants.length > 0 ? 1 : 0;

  // Servings coverage
  const validServingsCount = variants.filter((v) => v.servings.value !== null && v.servings.conflicts.length === 0).length;
  const servingsScore = variants.length > 0 ? validServingsCount / variants.length : 0;

  // Quantities & Ingredients coverage
  let totalIngs = 0;
  let normalizedQuantitiesCount = 0;
  let resolvedIngsCount = 0;

  for (const v of variants) {
    for (const ing of v.ingredients) {
      totalIngs++;
      if (ing.quantity && ing.quantity.normalizedValue !== null && ing.quantity.unit !== null) {
        normalizedQuantitiesCount++;
      }
      if (ing.resolvedIngredientId) {
        resolvedIngsCount++;
      }
    }
  }

  const quantitiesScore = totalIngs > 0 ? normalizedQuantitiesCount / totalIngs : 0;
  const ingredientsScore = totalIngs > 0 ? resolvedIngsCount / totalIngs : 0;

  // Steps coverage
  const withStepsCount = variants.filter((v) => v.steps.length > 0).length;
  const stepsScore = variants.length > 0 ? withStepsCount / variants.length : 0;

  // Timing coverage
  const withTimingCount = variants.filter((v) => v.timing.prepMinutes.value !== null || v.timing.cookMinutes.value !== null).length;
  const timingScore = variants.length > 0 ? withTimingCount / variants.length : 0;

  // Outcome coverage
  const withOutcomeCount = variants.filter(
    (v) =>
      v.outcome.appearance.value.length > 0 ||
      v.outcome.texture.value.length > 0 ||
      v.outcome.aroma.value.length > 0 ||
      v.outcome.donenessCues.value.length > 0 ||
      v.outcome.servingNotes.value.length > 0,
  ).length;
  const outcomeScore = variants.length > 0 ? withOutcomeCount / variants.length : 0;

  // Safety & Nutrition scores
  const safetyScore = safetyStatus === 'sourced' ? 1 : safetyStatus === 'partial' ? 0.5 : 0;
  const nutritionScore = nutritionStatus === 'sourced' ? 1 : nutritionStatus === 'partial' ? 0.5 : 0;

  // Rights score
  const knownRightsCount = sources.filter((s) => s.rights.status !== 'unknown').length;
  const rightsScore = sources.length > 0 ? knownRightsCount / sources.length : 0;

  const blockers: string[] = [];
  const warnings: string[] = [];

  if (sourceCount === 0) {
    blockers.push('Hồ sơ chưa có nguồn kiểm chứng nào.');
  }
  if (variants.length === 0) {
    blockers.push('Chưa xác định được biến thể món ăn nào.');
  }

  for (const c of conflicts) {
    if (c.path.includes('servings')) {
      blockers.push(`Bất đồng khẩu phần chưa giải quyết: ${c.description}`);
    } else {
      warnings.push(`Bất đồng dữ liệu: ${c.description}`);
    }
  }

  for (const u of unresolved) {
    if (u.impact === 'blocking') {
      blockers.push(`Khoảng trống chặn xuất bản: ${u.description}`);
    } else {
      warnings.push(`Chưa giải quyết: ${u.description}`);
    }
  }

  if (nutritionStatus === 'unknown') {
    warnings.push('Thông tin dinh dưỡng / calo chưa có nguồn kiểm chứng độc lập (R22: ghi nhận unknown).');
  }

  if (safetyStatus === 'unknown') {
    warnings.push('Thông tin an toàn thực phẩm chưa có nguồn thẩm định.');
  }

  return {
    coverage: {
      identity: identityScore,
      servings: Number(servingsScore.toFixed(2)),
      quantities: Number(quantitiesScore.toFixed(2)),
      steps: Number(stepsScore.toFixed(2)),
      timing: Number(timingScore.toFixed(2)),
      ingredients: Number(ingredientsScore.toFixed(2)),
      safety: safetyScore,
      nutrition: nutritionScore,
      rights: Number(rightsScore.toFixed(2)),
      outcome: Number(outcomeScore.toFixed(2)),
    },
    sourceCount,
    independentDomainCount,
    conflictCount: conflicts.length,
    unresolvedCount: unresolved.length,
    blockers,
    warnings,
  };
}
