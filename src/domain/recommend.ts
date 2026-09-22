/**
 * @file recommend.ts
 * T07: Deterministic recipe recommendation engine (synthetic slice).
 *
 * All logic is pure and deterministic:
 * - Public exposure mode fails closed (empty suggestions, no catalog leakage).
 * - Synthetic mode operates strictly on status: 'fixture'.
 * - MealType, servings range, and requiredEquipment filtering.
 * - Strict allergen exclusions fail closed via strictAllergySafe.
 * - Scaling with review-needed quantities blocks the candidate.
 * - Ephemeral single-dish allocation from immutable original snapshot.
 * - Distinguishes sufficient, shortage, and needs_confirmation (unknown/missing stock).
 * - Deterministic sorting and input immutability preserved.
 */

import type {
  ContractBundle,
  InventoryLot,
  Quantity,
  ValidationResult,
  Recipe,
  Ingredient,
} from './types';

import { validateBundle, strictAllergySafe } from './contract';
import { scaleRecipe } from './scale';
import { allocateMenu } from './allocate';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'drink';
export type CalorieLevel = 'low' | 'medium' | 'high';

export interface RecommendInput {
  catalog: Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'>;
  inventorySnapshot: InventoryLot[];
  asOfDate: string;
  servings: number;
  mealType?: MealType;
  calorieLevel?: CalorieLevel;
  availableEquipment?: readonly string[];
  excludedAllergenTags?: readonly string[];
  selectedSkuByIngredient?: Readonly<Record<string, string>>;
  onlyOnHand?: boolean;
  includeDrinkSuggestions?: boolean;
  exposure: { kind: 'synthetic' } | { kind: 'public' };
}


export interface RecommendationLine {
  ingredientId: string;
  required: Quantity;
  assignedFromKnownStock: Quantity;
  knownStockGap: Quantity | null;
  unknownStock: boolean;
  missingEligibleLot: boolean;
}

export interface Recommendation {
  recipeId: string;
  kind: 'dish' | 'optional_drink';
  availability: 'sufficient' | 'shortage' | 'needs_confirmation';
  lines: RecommendationLine[];
  publicEligible: false;
  warnings: string[];
}

export interface RecommendOutput {
  suggestions: Recommendation[];
  blocked: Array<{ recipeId: string; reasons: string[] }>;
}

const copyQuantity = (q: Quantity): Quantity => ({ value: q.value, unit: q.unit });

const validIsoDate = (str: unknown): boolean => {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const d = new Date(`${str}T00:00:00Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === str;
};

/**
 * Bảng ước tính năng lượng tham khảo (kcal) cho các nguyên liệu
 * Phục vụ lọc calo theo yêu cầu người dùng mà không làm thay đổi schema v1 đóng băng
 */
const INGREDIENT_KCAL_PER_UNIT: Record<string, number> = {
  'egg-chicken-raw': 72,       // ~72 kcal / 1 quả trứng gà
  'egg-duck-raw': 130,         // ~130 kcal / 1 quả trứng vịt
  'tomato-fresh-raw': 0.18,    // ~18 kcal / 100g
  'choy-sum-fresh': 0.15,      // ~15 kcal / 100g
  'mustard-greens-fresh': 0.20, // ~20 kcal / 100g
  'ginger-fresh': 0.80,        // ~80 kcal / 100g
  'lemongrass-fresh': 0.99,    // ~99 kcal / 100g
  'mung-bean-whole-dry': 3.47,  // ~347 kcal / 100g
  'rice-regular-dry': 3.65,    // ~365 kcal / 100g
  'rice-glutinous-dry': 3.70,  // ~370 kcal / 100g
  'fixture-pork': 2.50,        // ~250 kcal / 100g
  'fixture-ingredient-a': 2.00,
};

/**
 * Ước tính năng lượng (kcal) trên mỗi suất ăn của công thức
 */
export function estimateRecipeCaloriesPerServing(
  recipe: Recipe,
  ingredients: readonly Ingredient[]
): number | null {
  const ingMap = new Map(ingredients.map(i => [i.id, i]));
  let totalKcal = 0;

  for (const item of recipe.ingredients) {
    const ing = ingMap.get(item.ingredientId);
    if (!ing) return null;
    const factor = INGREDIENT_KCAL_PER_UNIT[item.ingredientId];
    if (factor === undefined) {
      if (ing.category === 'vegetable') {
        totalKcal += item.quantity.value * 0.2;
      } else if (ing.category === 'meat' || ing.category === 'poultry' || ing.category === 'fish') {
        totalKcal += item.quantity.value * 2.0;
      } else if (ing.category === 'egg') {
        totalKcal += item.quantity.value * 70;
      } else {
        return null;
      }
    } else {
      totalKcal += item.quantity.value * factor;
    }
  }

  return recipe.baseServings > 0 ? Math.round(totalKcal / recipe.baseServings) : null;
}

export function recommendRecipes(input: RecommendInput): ValidationResult<RecommendOutput> {
  if (!input || typeof input !== 'object') {
    return { ok: false, errors: ['recommendRecipes requires an input object'] };
  }

  // 1. Fail closed immediately in public mode (no catalog disclosure)
  if (input.exposure?.kind === 'public') {
    return {
      ok: true,
      value: { suggestions: [], blocked: [] },
      errors: [],
    };
  }

  if (input.exposure?.kind !== 'synthetic') {
    return { ok: false, errors: ['exposure must be { kind: "synthetic" } or { kind: "public" }'] };
  }

  // 2. Validate input parameters
  if (!validIsoDate(input.asOfDate)) {
    return { ok: false, errors: ['asOfDate must be a valid ISO calendar date YYYY-MM-DD'] };
  }
  if (!Number.isSafeInteger(input.servings) || input.servings <= 0) {
    return { ok: false, errors: ['servings must be a positive safe integer'] };
  }
  if (!input.catalog || !Array.isArray(input.catalog.ingredients) ||
      !Array.isArray(input.catalog.recipes) || !Array.isArray(input.catalog.sources) ||
      !Array.isArray(input.inventorySnapshot)) {
    return { ok: false, errors: ['catalog and inventorySnapshot arrays are required'] };
  }

  // 3. Validate contract bundle with frozen validateBundle
  const bundleCheck = validateBundle({
    ingredients: input.catalog.ingredients,
    recipes: input.catalog.recipes,
    sources: input.catalog.sources,
    selections: [],
    lots: input.inventorySnapshot,
  });
  if (!bundleCheck.ok) {
    return { ok: false, errors: [...bundleCheck.errors].sort() };
  }

  const ingredientMap = new Map(input.catalog.ingredients.map(i => [i.id, i]));
  const suggestions: Recommendation[] = [];
  const blockedMap = new Map<string, string[]>();

  const addBlocked = (recipeId: string, reason: string) => {
    const existing = blockedMap.get(recipeId) ?? [];
    existing.push(reason);
    blockedMap.set(recipeId, existing);
  };

  // Sort candidate recipes deterministically by recipe ID
  const candidateRecipes = [...input.catalog.recipes].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  for (const candidate of candidateRecipes) {
    // Synthetic mode only operates on fixture recipes
    if (candidate.status !== 'fixture') {
      continue;
    }

    // Meal type matching
    if (input.mealType !== undefined) {
      if (!candidate.mealTypes.includes(input.mealType)) {
        continue;
      }
    }

    // Calorie / Nutrition filter (ăn ít hay nhiều calo)
    if (input.calorieLevel !== undefined) {
      const kcal = estimateRecipeCaloriesPerServing(candidate, input.catalog.ingredients);
      if (kcal === null) {
        addBlocked(candidate.id, 'Cannot estimate recipe calories; nutrition data incomplete');
        continue;
      }
      if (input.calorieLevel === 'low' && kcal > 400) {
        addBlocked(candidate.id, `Estimated calories ${kcal} kcal exceeds low-calorie threshold (<= 400 kcal)`);
        continue;
      }
      if (input.calorieLevel === 'medium' && (kcal <= 400 || kcal > 700)) {
        addBlocked(candidate.id, `Estimated calories ${kcal} kcal out of medium range (400 - 700 kcal)`);
        continue;
      }
      if (input.calorieLevel === 'high' && kcal <= 700) {
        addBlocked(candidate.id, `Estimated calories ${kcal} kcal below high-calorie threshold (> 700 kcal)`);
        continue;
      }
    }



    // Servings range
    if (input.servings < candidate.minServings || input.servings > candidate.maxServings) {
      addBlocked(
        candidate.id,
        `Servings ${input.servings} out of range [${candidate.minServings}, ${candidate.maxServings}]`
      );
      continue;
    }

    // Required equipment
    if (input.availableEquipment !== undefined) {
      const missing = candidate.requiredEquipment.filter(eq => !input.availableEquipment!.includes(eq));
      if (missing.length > 0) {
        addBlocked(candidate.id, `Missing required equipment: ${missing.join(', ')}`);
        continue;
      }
    }

    // Excluded allergen tags
    if (input.excludedAllergenTags && input.excludedAllergenTags.length > 0) {
      const isSafe = strictAllergySafe(
        candidate,
        input.catalog.ingredients,
        [...input.excludedAllergenTags],
        input.selectedSkuByIngredient ?? {}
      );
      if (!isSafe) {
        addBlocked(candidate.id, 'allergen_risk: contains excluded allergen or lacks verified allergen clearance');
        continue;
      }
    }

    // Scale candidate recipe
    const scaled = scaleRecipe(candidate, { servings: input.servings });
    if (!scaled.ok) {
      addBlocked(candidate.id, `Scaling error: ${scaled.errors.join('; ')}`);
      continue;
    }
    const hasReviewScaling = scaled.value.ingredients.some(
      ing => ing.scaling === 'review' || ing.quantity === null
    );
    if (hasReviewScaling) {
      addBlocked(candidate.id, 'manual_quantity_review: contains ingredients requiring manual quantity review');
      continue;
    }

    // Drink handling
    const isDrink = candidate.mealTypes.includes('drink');
    if (isDrink && !input.includeDrinkSuggestions) {
      continue;
    }
    const kind: Recommendation['kind'] = isDrink ? 'optional_drink' : 'dish';

    // Ephemeral single-dish allocation
    const ephemeralAllocation = allocateMenu({
      catalog: input.catalog,
      selections: [{
        schemaVersion: 1,
        selectionId: 'ephemeral-t07',
        recipeId: candidate.id,
        servings: input.servings,
      }],
      inventorySnapshot: input.inventorySnapshot,
      snapshotId: 'ephemeral-t07-snapshot',
      asOfDate: input.asOfDate,
    });

    if (!ephemeralAllocation.ok) {
      addBlocked(candidate.id, `Allocation error: ${ephemeralAllocation.errors.join('; ')}`);
      continue;
    }

    const dishLines = ephemeralAllocation.value.perDish[0]?.lines ?? [];
    const lines: RecommendationLine[] = [];
    let dishHasNeedsConfirmation = false;
    let dishHasShortage = false;

    for (const dLine of dishLines) {
      const ing = ingredientMap.get(dLine.ingredientId);
      const expectedForm = ing?.form;

      // Check if any safe, unexpired, matching lot exists in inventorySnapshot
      const eligibleLots = input.inventorySnapshot.filter(l =>
        l.ingredientId === dLine.ingredientId &&
        l.form === expectedForm &&
        l.safetyStatus === 'safe' &&
        (l.expiryDate === undefined || l.expiryDate >= input.asOfDate)
      );

      const missingEligibleLot = eligibleLots.length === 0;
      const isUnknown = dLine.unknownStock || missingEligibleLot;

      let knownStockGap: Quantity | null = null;
      if (isUnknown) {
        dishHasNeedsConfirmation = true;
      } else {
        knownStockGap = copyQuantity(dLine.shortage);
        if (knownStockGap.value > 0) {
          dishHasShortage = true;
        }
      }

      lines.push({
        ingredientId: dLine.ingredientId,
        required: copyQuantity(dLine.requiredTotal),
        assignedFromKnownStock: copyQuantity(dLine.assignedFromStock),
        knownStockGap,
        unknownStock: isUnknown,
        missingEligibleLot,
      });
    }

    // Sort lines deterministically by ingredientId
    lines.sort((a, b) => (a.ingredientId < b.ingredientId ? -1 : a.ingredientId > b.ingredientId ? 1 : 0));

    let availability: Recommendation['availability'] = 'sufficient';
    if (dishHasNeedsConfirmation) {
      availability = 'needs_confirmation';
    } else if (dishHasShortage) {
      availability = 'shortage';
    }

    // onlyOnHand filter
    if (input.onlyOnHand && availability !== 'sufficient') {
      continue;
    }

    suggestions.push({
      recipeId: candidate.id,
      kind,
      availability,
      lines,
      publicEligible: false,
      warnings: [...ephemeralAllocation.value.warnings],
    });
  }

  // Deterministic sort order for suggestions:
  // 1. Availability rank: 'sufficient' (0) < 'shortage' (1) < 'needs_confirmation' (2)
  // 2. Count of positive-gap lines ascending
  // 3. recipeId lexicographic
  const rank = (a: Recommendation['availability']): number => {
    switch (a) {
      case 'sufficient': return 0;
      case 'shortage': return 1;
      case 'needs_confirmation': return 2;
    }
  };

  suggestions.sort((a, b) => {
    const rA = rank(a.availability);
    const rB = rank(b.availability);
    if (rA !== rB) return rA - rB;

    const positiveGapsA = a.lines.filter(l => l.knownStockGap !== null && l.knownStockGap.value > 0).length;
    const positiveGapsB = b.lines.filter(l => l.knownStockGap !== null && l.knownStockGap.value > 0).length;
    if (positiveGapsA !== positiveGapsB) return positiveGapsA - positiveGapsB;

    return a.recipeId < b.recipeId ? -1 : a.recipeId > b.recipeId ? 1 : 0;
  });

  const blocked = Array.from(blockedMap.entries())
    .map(([recipeId, reasons]) => ({ recipeId, reasons }))
    .sort((a, b) => (a.recipeId < b.recipeId ? -1 : a.recipeId > b.recipeId ? 1 : 0));

  return {
    ok: true,
    value: { suggestions, blocked },
    errors: [],
  };
}
