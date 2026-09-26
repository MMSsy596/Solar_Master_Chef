import type { Recipe } from '../../domain/types';

const FNV64_OFFSET_BASIS = 0xcbf29ce484222325n;
const FNV64_PRIME = 0x100000001b3n;
const MASK64 = 0xffffffffffffffffn;

const textEncoder = new TextEncoder();

/**
 * Genuine 64-bit FNV-1a hash implementation using native BigInt and UTF-8 encoding.
 * Implements the canonical 64-bit FNV-1a specification:
 * - Offset basis: 0xcbf29ce484222325n (14695981039346656037)
 * - Prime: 0x100000001b3n (1099511628211)
 * Produces a deterministic 16-hex-character output without external dependencies.
 */
function fnv1a64(input: string): string {
  const bytes = textEncoder.encode(input);
  let hash = FNV64_OFFSET_BASIS;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= BigInt(bytes[i]);
    hash = (hash * FNV64_PRIME) & MASK64;
  }
  return hash.toString(16).padStart(16, '0');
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
