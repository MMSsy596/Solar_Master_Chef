import { createHash } from 'node:crypto';
import type { CookingStep, Recipe, RecipeIngredient } from '../domain/types.ts';

/**
 * Recursively sorts all keys in an object to produce stable canonical JSON.
 */
function sortObjectKeys(obj: unknown): unknown {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(sortObjectKeys);
  }

  const sorted: Record<string, unknown> = {};
  const keys = Object.keys(obj as Record<string, unknown>).sort();
  for (const k of keys) {
    sorted[k] = sortObjectKeys((obj as Record<string, unknown>)[k]);
  }
  return sorted;
}

/**
 * Prepares a Recipe v1 object for canonical serialization according to ADR-PUB-MANIFEST:
 * - Ordered arrays (ingredients, steps) preserve their exact order.
 * - Set-like arrays (mealTypes, requiredEquipment, sourceIds, step.dependsOn, step.equipment,
 *   step.foodSafetyNotes, step.ingredientsUsed) are sorted lexicographically.
 * - All object keys are recursively sorted.
 */
export function canonicalizeRecipeV1(recipe: Recipe): string {
  // Sort set-like arrays in steps
  const normalizedSteps: CookingStep[] = recipe.steps.map((st) => ({
    id: st.id,
    titleVi: st.titleVi,
    instructionVi: st.instructionVi,
    dependsOn: [...st.dependsOn].sort(),
    activeMinutes: st.activeMinutes,
    passiveMinutes: st.passiveMinutes,
    equipment: [...st.equipment].sort(),
    foodSafetyNotes: st.foodSafetyNotes ? [...st.foodSafetyNotes].sort() : undefined,
    ingredientsUsed: st.ingredientsUsed ? [...st.ingredientsUsed].sort() : undefined,
  }));

  // Preserve ingredients array order intact
  const normalizedIngredients: RecipeIngredient[] = recipe.ingredients.map((ing) => ({
    ingredientId: ing.ingredientId,
    quantity: {
      value: ing.quantity.value,
      unit: ing.quantity.unit,
    },
    role: ing.role,
    required: ing.required,
    scaling: ing.scaling,
  }));

  const canonicalObj = {
    schemaVersion: recipe.schemaVersion,
    id: recipe.id,
    titleVi: recipe.titleVi,
    status: recipe.status,
    sourceIds: [...recipe.sourceIds].sort(),
    mealTypes: [...recipe.mealTypes].sort(),
    baseServings: recipe.baseServings,
    minServings: recipe.minServings,
    maxServings: recipe.maxServings,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    requiredEquipment: [...recipe.requiredEquipment].sort(),
    ingredients: normalizedIngredients,
    steps: normalizedSteps,
    nutrition: recipe.nutrition
      ? {
          status: recipe.nutrition.status,
          sourceIds: recipe.nutrition.sourceIds ? [...recipe.nutrition.sourceIds].sort() : undefined,
          kcalPerServing: recipe.nutrition.kcalPerServing,
        }
      : null,
    reviewedBy: recipe.reviewedBy,
    reviewedAt: recipe.reviewedAt,
    safetyReview: recipe.safetyReview,
    scalingNotes: recipe.scalingNotes,
  };

  const sorted = sortObjectKeys(canonicalObj);
  return JSON.stringify(sorted);
}

/**
 * Computes deterministic SHA-256 digest of canonical Recipe v1.
 * Format: sha256-canonical-json-v1:<64hex>
 */
export function sha256RecipeDigest(recipe: Recipe): string {
  const canonicalJson = canonicalizeRecipeV1(recipe);
  const hashHex = createHash('sha256').update(canonicalJson, 'utf8').digest('hex');
  return `sha256-canonical-json-v1:${hashHex}`;
}
