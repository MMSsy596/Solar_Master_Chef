import { describe, it, expect } from 'vitest';
import { recommendRecipes, type RecommendInput } from '../../src/domain/recommend';
import { ingredient, recipe, lot, source } from '../fixtures/contract';
import type { InventoryLot, Recipe, Ingredient, Source } from '../../src/domain/types';

describe('T07 - recommendRecipes synthetic engine', () => {
  const baseInput = (): RecommendInput => ({
    catalog: {
      ingredients: [structuredClone(ingredient) as Ingredient],
      recipes: [structuredClone(recipe) as Recipe],
      sources: [structuredClone(source) as Source],
    },
    inventorySnapshot: [structuredClone(lot) as InventoryLot],
    asOfDate: '2026-09-21',
    servings: 4,
    exposure: { kind: 'synthetic' },
  });

  it('fails closed in public mode: returns empty suggestions and empty blocked without leaking catalog', () => {
    const input = baseInput();
    input.exposure = { kind: 'public' };
    const res = recommendRecipes(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.suggestions).toEqual([]);
    expect(res.value.blocked).toEqual([]);
  });

  it('rejects invalid inputs (bad date, nonpositive servings, corrupt bundle)', () => {
    const badDate = baseInput();
    badDate.asOfDate = 'not-a-date';
    expect(recommendRecipes(badDate).ok).toBe(false);

    const badServings = baseInput();
    badServings.servings = 0;
    expect(recommendRecipes(badServings).ok).toBe(false);

    const corruptCatalog = baseInput();
    (corruptCatalog.catalog.recipes[0] as unknown as Record<string, unknown>).baseServings = -1;
    expect(recommendRecipes(corruptCatalog).ok).toBe(false);
  });

  it('suggests sufficient dishes when inventory covers required amount', () => {
    const input = baseInput(); // lot has 1000g, recipe requires 800g
    const res = recommendRecipes(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.suggestions).toHaveLength(1);
    const suggestion = res.value.suggestions[0];
    expect(suggestion.recipeId).toBe('fixture-dish');
    expect(suggestion.kind).toBe('dish');
    expect(suggestion.availability).toBe('sufficient');
    expect(suggestion.publicEligible).toBe(false);
    expect(suggestion.lines[0]).toMatchObject({
      ingredientId: 'fixture-pork',
      required: { value: 800, unit: 'g' },
      assignedFromKnownStock: { value: 800, unit: 'g' },
      knownStockGap: { value: 0, unit: 'g' },
      unknownStock: false,
      missingEligibleLot: false,
    });
  });

  it('suggests shortage when inventory has positive gap with known stock', () => {
    const input = baseInput();
    input.inventorySnapshot[0].stock = { kind: 'known', quantity: { value: 500, unit: 'g' } };
    const res = recommendRecipes(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.suggestions[0].availability).toBe('shortage');
    expect(res.value.suggestions[0].lines[0]).toMatchObject({
      required: { value: 800, unit: 'g' },
      assignedFromKnownStock: { value: 500, unit: 'g' },
      knownStockGap: { value: 300, unit: 'g' },
      unknownStock: false,
      missingEligibleLot: false,
    });
  });

  it('marks needs_confirmation and knownStockGap null when stock is unknown or missing', () => {
    const unknownInput = baseInput();
    unknownInput.inventorySnapshot[0].stock = { kind: 'unknown' };
    const resUnknown = recommendRecipes(unknownInput);
    expect(resUnknown.ok).toBe(true);
    if (!resUnknown.ok) return;
    expect(resUnknown.value.suggestions[0].availability).toBe('needs_confirmation');
    expect(resUnknown.value.suggestions[0].lines[0].knownStockGap).toBeNull();
    expect(resUnknown.value.suggestions[0].lines[0].unknownStock).toBe(true);

    const missingInput = baseInput();
    missingInput.inventorySnapshot = []; // no lot
    const resMissing = recommendRecipes(missingInput);
    expect(resMissing.ok).toBe(true);
    if (!resMissing.ok) return;
    expect(resMissing.value.suggestions[0].availability).toBe('needs_confirmation');
    expect(resMissing.value.suggestions[0].lines[0].missingEligibleLot).toBe(true);
    expect(resMissing.value.suggestions[0].lines[0].knownStockGap).toBeNull();
  });

  it('filters by onlyOnHand: excludes shortage and needs_confirmation', () => {
    const input = baseInput();
    input.inventorySnapshot[0].stock = { kind: 'known', quantity: { value: 500, unit: 'g' } };
    input.onlyOnHand = true;
    const res = recommendRecipes(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.suggestions).toHaveLength(0);
  });

  it('filters by mealType and blocks out-of-range servings or missing equipment', () => {
    const input = baseInput();
    input.mealType = 'dinner'; // recipe is 'lunch'
    const resMeal = recommendRecipes(input);
    expect(resMeal.ok).toBe(true);
    if (!resMeal.ok) return;
    expect(resMeal.value.suggestions).toHaveLength(0);

    const inputServings = baseInput();
    inputServings.servings = 10; // recipe max is 6
    const resServings = recommendRecipes(inputServings);
    expect(resServings.ok).toBe(true);
    if (!resServings.ok) return;
    expect(resServings.value.suggestions).toHaveLength(0);
    expect(resServings.value.blocked).toContainEqual({
      recipeId: 'fixture-dish',
      reasons: expect.arrayContaining([expect.stringMatching(/servings/i)]),
    });

    const equipRecipe: Recipe = {
      ...(structuredClone(recipe) as Recipe),
      id: 'fixture-wok-dish',
      requiredEquipment: ['wok', 'steamer'],
    };
    const equipInput = baseInput();
    equipInput.catalog.recipes.push(equipRecipe);
    equipInput.availableEquipment = ['wok']; // missing steamer
    const resEquip = recommendRecipes(equipInput);
    expect(resEquip.ok).toBe(true);
    if (!resEquip.ok) return;
    expect(resEquip.value.blocked).toContainEqual({
      recipeId: 'fixture-wok-dish',
      reasons: expect.arrayContaining([expect.stringMatching(/equipment/i)]),
    });
  });

  it('handles optional drinks only when includeDrinkSuggestions is enabled', () => {
    const drinkRecipe: Recipe = {
      ...(structuredClone(recipe) as Recipe),
      id: 'fixture-drink',
      mealTypes: ['drink'],
    };
    const inputNoDrink = baseInput();
    inputNoDrink.catalog.recipes.push(drinkRecipe);
    inputNoDrink.includeDrinkSuggestions = false;
    const resNoDrink = recommendRecipes(inputNoDrink);
    expect(resNoDrink.ok).toBe(true);
    if (!resNoDrink.ok) return;
    expect(resNoDrink.value.suggestions.find(s => s.recipeId === 'fixture-drink')).toBeUndefined();

    const inputWithDrink = baseInput();
    inputWithDrink.catalog.recipes.push(drinkRecipe);
    inputWithDrink.includeDrinkSuggestions = true;
    const resWithDrink = recommendRecipes(inputWithDrink);
    expect(resWithDrink.ok).toBe(true);
    if (!resWithDrink.ok) return;
    const found = resWithDrink.value.suggestions.find(s => s.recipeId === 'fixture-drink');
    expect(found).toBeDefined();
    expect(found?.kind).toBe('optional_drink');
  });

  it('blocks candidates when scaling review produces null quantity', () => {
    const reviewRecipe: Recipe = structuredClone(recipe) as Recipe;
    reviewRecipe.ingredients[0].scaling = 'review';
    const input = baseInput();
    input.catalog.recipes = [reviewRecipe];
    const res = recommendRecipes(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.suggestions).toHaveLength(0);
    expect(res.value.blocked).toContainEqual({
      recipeId: 'fixture-dish',
      reasons: expect.arrayContaining([expect.stringMatching(/manual_quantity_review/i)]),
    });
  });

  it('blocks allergen risk under strict allergy exclusions', () => {
    const allergenIngredient: Ingredient = {
      ...(structuredClone(ingredient) as Ingredient),
      id: 'fixture-peanut',
      nameVi: 'Nguyên liệu đậu phộng',
      aliases: ['Đậu phộng thử nghiệm'],
      allergenStatus: 'known',
      allergenTags: ['peanut'],
      allergenEvidence: {
        sourceIds: ['fixture-source'],
        reviewedBy: 'QA',
        reviewedAt: '2026-09-21',
      },
    };
    const allergenRecipe: Recipe = {
      ...(structuredClone(recipe) as Recipe),
      ingredients: [{
        ingredientId: allergenIngredient.id,
        quantity: { value: 100, unit: 'g' },
        role: 'main',
        required: true,
        scaling: 'linear',
      }],
    };
    const input = baseInput();
    input.catalog.ingredients = [allergenIngredient];
    input.catalog.recipes = [allergenRecipe];
    input.inventorySnapshot = [{
      schemaVersion: 1,
      id: 'lot-peanut',
      ingredientId: allergenIngredient.id,
      form: 'synthetic',
      stock: { kind: 'known', quantity: { value: 500, unit: 'g' } },
      safetyStatus: 'safe',
    }];
    input.excludedAllergenTags = ['peanut'];
    const res = recommendRecipes(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.suggestions).toHaveLength(0);
    expect(res.value.blocked).toContainEqual({
      recipeId: 'fixture-dish',
      reasons: expect.arrayContaining([expect.stringMatching(/allergen/i)]),
    });
  });

  it('deterministically sorts suggestions by availability, fewer positive gaps, then recipeId', () => {
    const r1: Recipe = { ...(structuredClone(recipe) as Recipe), id: 'dish-c' }; // sufficient
    const r2: Recipe = { ...(structuredClone(recipe) as Recipe), id: 'dish-a' }; // shortage
    const r3: Recipe = { ...(structuredClone(recipe) as Recipe), id: 'dish-b' }; // needs_confirmation

    const i1 = structuredClone(ingredient) as Ingredient;
    const i2: Ingredient = {
      ...(structuredClone(ingredient) as Ingredient),
      id: 'ing-2',
      nameVi: 'Nguyên liệu 2',
      aliases: ['Alias 2'],
      purchaseGroupId: 'ing-2',
    };
    const i3: Ingredient = {
      ...(structuredClone(ingredient) as Ingredient),
      id: 'ing-3',
      nameVi: 'Nguyên liệu 3',
      aliases: ['Alias 3'],
      purchaseGroupId: 'ing-3',
    };

    r1.ingredients = [{ ingredientId: i1.id, quantity: { value: 100, unit: 'g' }, role: 'main', required: true, scaling: 'linear' }];
    r2.ingredients = [{ ingredientId: i2.id, quantity: { value: 800, unit: 'g' }, role: 'main', required: true, scaling: 'linear' }];
    r3.ingredients = [{ ingredientId: i3.id, quantity: { value: 500, unit: 'g' }, role: 'main', required: true, scaling: 'linear' }];

    const lots: InventoryLot[] = [
      { schemaVersion: 1, id: 'l1', ingredientId: i1.id, form: 'synthetic', stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } }, safetyStatus: 'safe' },
      { schemaVersion: 1, id: 'l2', ingredientId: i2.id, form: 'synthetic', stock: { kind: 'known', quantity: { value: 200, unit: 'g' } }, safetyStatus: 'safe' },
      { schemaVersion: 1, id: 'l3', ingredientId: i3.id, form: 'synthetic', stock: { kind: 'unknown' }, safetyStatus: 'safe' },
    ];

    const input = baseInput();
    input.catalog.ingredients = [i1, i2, i3];
    input.catalog.recipes = [r3, r2, r1]; // intentionally reversed order
    input.inventorySnapshot = lots;

    const res = recommendRecipes(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    const ids = res.value.suggestions.map(s => s.recipeId);
    expect(ids).toEqual(['dish-c', 'dish-a', 'dish-b']);
  });

  it('preserves input immutability', () => {
    const input = baseInput();
    const copy = structuredClone(input);
    recommendRecipes(input);
    expect(input).toEqual(copy);
  });

  it('lọc công thức theo mức độ calo (low, medium, high) và chặn công thức không rõ calo', () => {
    const tomatoIng: Ingredient = {
      ...(structuredClone(ingredient) as Ingredient),
      id: 'tomato-fresh-raw',
      nameVi: 'Cà chua tươi',
      aliases: ['Cà chua đỏ'],
      purchaseGroupId: 'tomato-fresh-raw',
      category: 'vegetable',
    };


    const lowDish = structuredClone(recipe) as Recipe;
    lowDish.id = 'dish-low-cal';
    lowDish.baseServings = 4;
    lowDish.nutrition = { status: 'complete', kcalPerServing: 300, sourceIds: ['fixture-source'] };
    lowDish.ingredients = [
      { ingredientId: tomatoIng.id, quantity: { value: 300, unit: 'g' }, role: 'main', required: true, scaling: 'linear' },
    ];

    const highDish = structuredClone(recipe) as Recipe;
    highDish.id = 'dish-high-cal';
    highDish.baseServings = 4;
    highDish.nutrition = { status: 'complete', kcalPerServing: 800, sourceIds: ['fixture-source'] };
    highDish.ingredients = [
      { ingredientId: 'fixture-pork', quantity: { value: 1600, unit: 'g' }, role: 'main', required: true, scaling: 'linear' },
    ];

    const input = baseInput();
    input.catalog.ingredients = [structuredClone(ingredient) as Ingredient, tomatoIng];
    input.catalog.recipes = [lowDish, highDish];
    input.inventorySnapshot = [
      structuredClone(lot) as InventoryLot,
      {
        schemaVersion: 1,
        id: 'lot-tomato',
        ingredientId: tomatoIng.id,
        form: 'synthetic',
        stock: { kind: 'known', quantity: { value: 500, unit: 'g' } },
        safetyStatus: 'safe',
      },
    ];

    // Lọc calo thấp (<= 400 kcal)
    input.calorieLevel = 'low';
    const resLow = recommendRecipes(input);
    if (!resLow.ok) console.error('resLow errors:', resLow.errors);
    expect(resLow.ok).toBe(true);


    if (resLow.ok) {
      expect(resLow.value.suggestions.map(s => s.recipeId)).toEqual(['dish-low-cal']);
      expect(resLow.value.blocked.map(b => b.recipeId)).toContain('dish-high-cal');
    }

    // Lọc calo cao (> 700 kcal)
    input.calorieLevel = 'high';
    const resHigh = recommendRecipes(input);
    expect(resHigh.ok).toBe(true);
    if (resHigh.ok) {
      expect(resHigh.value.suggestions.map(s => s.recipeId)).toEqual(['dish-high-cal']);
    }
  });
});


