import type { Recipe } from '../../domain/types';

/**
 * 64-bit FNV-1a hash implementation for deterministic, dependency-free content fingerprinting.
 * Combines two 32-bit FNV-1a rounds with distinct initial seeds and primes.
 */
function fnv1a64(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x84222325;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c;
    h2 = Math.imul(h2, 0x000001b3);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}`;
}

/**
 * Derives a deterministic, content-based revision fingerprint from a Recipe object.
 *
 * Invariants & Ordering:
 * - Meal types and required equipment are sorted alphabetically to avoid false revision mismatches from harmless reordering.
 * - Cooking steps and recipe ingredients preserve sequential definition order (as order of steps and ingredients matters for execution).
 * - schemaVersion alone is NOT used as revision identity.
 *
 * Format: `recipe-rev-<16-hex-characters>`
 */
export function getRecipeContentRevision(recipe: Recipe): string {
  const normalized = {
    id: recipe.id,
    titleVi: recipe.titleVi,
    status: recipe.status,
    baseServings: recipe.baseServings,
    minServings: recipe.minServings,
    maxServings: recipe.maxServings,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    mealTypes: [...(recipe.mealTypes ?? [])].sort(),
    requiredEquipment: [...(recipe.requiredEquipment ?? [])].sort(),
    ingredients: (recipe.ingredients ?? []).map((ing) => ({
      ingredientId: ing.ingredientId,
      quantityValue: ing.quantity.value,
      quantityUnit: ing.quantity.unit,
      role: ing.role,
      required: ing.required,
      scaling: ing.scaling,
    })),
    steps: (recipe.steps ?? []).map((step) => ({
      id: step.id,
      titleVi: step.titleVi,
      instructionVi: step.instructionVi ?? '',
      activeMinutes: step.activeMinutes,
      passiveMinutes: step.passiveMinutes ?? 0,
      dependsOn: [...(step.dependsOn ?? [])].sort(),
      equipment: [...(step.equipment ?? [])].sort(),
      foodSafetyNotes: [...(step.foodSafetyNotes ?? [])].sort(),
      ingredientsUsed: [...(step.ingredientsUsed ?? [])].sort(),
    })),
    nutrition: {
      status: recipe.nutrition?.status ?? 'unknown',
      kcalPerServing: recipe.nutrition?.kcalPerServing ?? null,
    },
    safetyReview: recipe.safetyReview
      ? { reviewedBy: recipe.safetyReview.reviewedBy, reviewedAt: recipe.safetyReview.reviewedAt }
      : null,
    scalingNotes: recipe.scalingNotes ?? '',
  };

  const serialized = JSON.stringify(normalized);
  const hash = fnv1a64(serialized);
  return `recipe-rev-${hash}`;
}
