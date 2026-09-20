import { validateRecipe } from './contract';
import type { Quantity, Recipe, RecipeIngredient } from './types';
import { convertQuantity, multiplyQuantity, QuantityOperationError } from './units';

export interface ScaleTarget {
  servings?: number;
  ingredientOverride?: { ingredientId: string; quantity: Quantity };
}

export type ScaledIngredient = Omit<RecipeIngredient, 'quantity'> & {
  quantity: Quantity | null;
  requiresReview: boolean;
};

export interface ScaledRecipe {
  recipeId: string;
  servings: number;
  factor: number;
  ingredients: ScaledIngredient[];
  prepMinutes: number;
  cookMinutes: number;
  nutritionStatus: Recipe['nutrition']['status'];
  warnings: string[];
}

export type ScaleResult =
  | { ok: true; value: ScaledRecipe; errors: [] }
  | { ok: false; errors: string[] };

// Review threshold, not a claim about what factor is safe for any real recipe.
const MAX_AUTOMATIC_FACTOR = 10;
const MIN_AUTOMATIC_FACTOR = 0.1;
const fail = (message: string): ScaleResult => ({ ok: false, errors: [message] });

/**
 * Pure draft calculation. Returns null for scaling:'review', never edits the recipe,
 * never infers nutrition, food-form yields or cooking-duration changes.
 * A main override implies an integer serving count under frozen MenuSelection v1.
 */
export function scaleRecipe(input: Recipe, target: ScaleTarget): ScaleResult {
  const checked = validateRecipe(input);
  if (!checked.ok) return { ok: false, errors: checked.errors };
  const recipe = checked.value;
  if (!target || typeof target !== 'object') return fail('A scaling target is required');
  const hasServings = target.servings !== undefined;
  const hasOverride = target.ingredientOverride !== undefined;
  if (hasServings === hasOverride) return fail('Supply exactly one of servings or a main ingredient override');

  const ids = new Set<string>();
  for (const ingredient of recipe.ingredients) {
    if (ids.has(ingredient.ingredientId)) return fail(`Duplicate ingredient identity ${ingredient.ingredientId} requires editorial resolution`);
    ids.add(ingredient.ingredientId);
  }

  let servings: number;
  let factor: number;
  if (hasServings) {
    const requested = target.servings;
    if (!Number.isSafeInteger(requested) || requested === undefined || requested <= 0)
      return fail('Servings must be a positive safe integer');
    servings = requested;
    factor = servings / recipe.baseServings;
  } else {
    const override = target.ingredientOverride;
    if (!override || typeof override.ingredientId !== 'string') return fail('A valid main ingredient override is required');
    const main = recipe.ingredients.find(i => i.ingredientId === override.ingredientId);
    if (!main || main.role !== 'main' || main.scaling !== 'linear')
      return fail(`Override ingredient ${override.ingredientId} must identify one linearly scalable main ingredient`);
    try {
      if (!override.quantity || !Number.isFinite(override.quantity.value) || override.quantity.value <= 0)
        return fail('Override quantity must be finite and strictly positive');
      const sameUnit = convertQuantity(override.quantity, main.quantity.unit);
      factor = sameUnit.value / main.quantity.value;
    } catch (error) {
      if (error instanceof QuantityOperationError) return fail(error.message);
      throw error;
    }
    const implied = recipe.baseServings * factor;
    if (!Number.isSafeInteger(implied)) {
      if (!Number.isFinite(implied) || Math.abs(implied - Math.round(implied)) > 1e-9 || !Number.isSafeInteger(Math.round(implied)))
        return fail('Main ingredient override implies noninteger or invalid servings; confirm a supported portion');
    }
    servings = Math.round(implied);
    // A tolerated floating-point near-integer must produce the canonical factor for v1 integer servings.
    factor = servings / recipe.baseServings;
  }

  if (!Number.isFinite(factor) || factor <= 0 ||
      factor > MAX_AUTOMATIC_FACTOR || factor < MIN_AUTOMATIC_FACTOR)
    return fail('Scale factor is outside the explicitly supported [0.1, 10] review policy');
  if (servings < recipe.minServings || servings > recipe.maxServings)
    return fail(`Servings ${servings} outside recipe range [${recipe.minServings}, ${recipe.maxServings}]`);

  const warnings: string[] = [];
  const ingredients: ScaledIngredient[] = [];
  try {
    for (const line of recipe.ingredients) {
      if (line.scaling === 'review') {
        ingredients.push({ ...line, quantity: null, requiresReview: true });
        warnings.push(`Manual quantity review required for ${line.ingredientId}`);
      } else {
        const quantity = line.scaling === 'fixed'
          ? { ...line.quantity }
          : multiplyQuantity(line.quantity, factor);
        ingredients.push({ ...line, quantity, requiresReview: false });
      }
    }
  } catch (error) {
    if (error instanceof QuantityOperationError) return fail(error.message);
    throw error;
  }
  if (factor !== 1) warnings.push('Cooking and preparation time estimates are unchanged and require review after scaling');
  if (recipe.nutrition.status !== 'complete') warnings.push(`Nutrition remains ${recipe.nutrition.status}; no nutritional values inferred`);
  return { ok: true, errors: [], value: {
    recipeId: recipe.id, servings, factor, ingredients,
    prepMinutes: recipe.prepMinutes, cookMinutes: recipe.cookMinutes,
    nutritionStatus: recipe.nutrition.status, warnings,
  } };
}
