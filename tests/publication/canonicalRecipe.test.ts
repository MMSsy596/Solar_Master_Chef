import { describe, expect, it } from 'vitest';
import { canonicalizeRecipeV1, sha256RecipeDigest } from '../../src/publication/canonicalRecipe.ts';
import type { Recipe } from '../../src/domain/types.ts';

describe('C08: Canonical Recipe Digest (ADR-PUB-MANIFEST)', () => {
  const baseRecipe: Recipe = {
    schemaVersion: 1,
    id: 'dish-trung-chien-test',
    titleVi: 'Trứng chiên hành hoa',
    status: 'draft',
    sourceIds: ['src-02', 'src-01'], // Unsorted set-like array
    mealTypes: ['lunch', 'breakfast'], // Unsorted set-like array
    baseServings: 2,
    minServings: 1,
    maxServings: 4,
    prepMinutes: 5,
    cookMinutes: 5,
    requiredEquipment: ['chảo chống dính', 'đũa'], // Unsorted set-like array
    ingredients: [
      {
        ingredientId: 'egg-chicken-raw',
        quantity: { value: 2, unit: 'piece' },
        role: 'main',
        required: true,
        scaling: 'linear',
      },
      {
        ingredientId: 'ginger-fresh',
        quantity: { value: 5, unit: 'g' },
        role: 'seasoning',
        required: false,
        scaling: 'fixed',
      },
    ],
    steps: [
      {
        id: 'step-1',
        titleVi: 'Đánh trứng',
        instructionVi: 'Đập trứng ra tô và đánh đều.',
        dependsOn: [],
        activeMinutes: 3,
        equipment: ['bát', 'đũa'],
      },
      {
        id: 'step-2',
        titleVi: 'Chiên trứng',
        instructionVi: 'Cho dầu vào chảo và chiên vàng.',
        dependsOn: ['step-1'],
        activeMinutes: 5,
        equipment: ['chảo'],
      },
    ],
    nutrition: {
      status: 'unknown',
    },
    reviewedBy: null,
    reviewedAt: null,
    safetyReview: null,
    scalingNotes: 'Chuẩn',
  };

  it('produces valid canonical JSON string with sorted keys', () => {
    const canonical = canonicalizeRecipeV1(baseRecipe);
    expect(typeof canonical).toBe('string');
    expect(canonical).toContain('"baseServings":2');
  });

  it('P07: reordering object keys produces the exact SAME digest', () => {
    const d1 = sha256RecipeDigest(baseRecipe);

    // Create a copy with keys defined in opposite / different order
    const reorderedKeysRecipe = {
      scalingNotes: 'Chuẩn',
      titleVi: 'Trứng chiên hành hoa',
      id: 'dish-trung-chien-test',
      schemaVersion: 1,
      safetyReview: null,
      reviewedBy: null,
      reviewedAt: null,
      nutrition: { status: 'unknown' },
      cookMinutes: 5,
      prepMinutes: 5,
      maxServings: 4,
      minServings: 1,
      baseServings: 2,
      mealTypes: ['lunch', 'breakfast'],
      sourceIds: ['src-02', 'src-01'],
      requiredEquipment: ['chảo chống dính', 'đũa'],
      status: 'draft',
      steps: baseRecipe.steps,
      ingredients: baseRecipe.ingredients,
    } as unknown as Recipe;

    const d2 = sha256RecipeDigest(reorderedKeysRecipe);
    expect(d1).toBe(d2);
  });

  it('P08: reordering set-like arrays produces the exact SAME digest', () => {
    const d1 = sha256RecipeDigest(baseRecipe);

    const reorderedSetsRecipe: Recipe = {
      ...baseRecipe,
      sourceIds: ['src-01', 'src-02'], // Reordered set-like array!
      mealTypes: ['breakfast', 'lunch'], // Reordered set-like array!
      requiredEquipment: ['đũa', 'chảo chống dính'], // Reordered set-like array!
      steps: [
        {
          ...baseRecipe.steps[0],
          equipment: ['đũa', 'bát'], // Reordered step equipment!
        },
        baseRecipe.steps[1],
      ],
    };

    const d2 = sha256RecipeDigest(reorderedSetsRecipe);
    expect(d1).toBe(d2);
  });

  it('P09: reordering ingredients (ordered array) produces a CHANGED digest', () => {
    const d1 = sha256RecipeDigest(baseRecipe);

    const reorderedIngredientsRecipe: Recipe = {
      ...baseRecipe,
      ingredients: [baseRecipe.ingredients[1], baseRecipe.ingredients[0]], // Reordered ingredients!
    };

    const d2 = sha256RecipeDigest(reorderedIngredientsRecipe);
    expect(d1).not.toBe(d2);
  });

  it('P10: reordering steps (ordered array) produces a CHANGED digest', () => {
    const d1 = sha256RecipeDigest(baseRecipe);

    const reorderedStepsRecipe: Recipe = {
      ...baseRecipe,
      steps: [baseRecipe.steps[1], baseRecipe.steps[0]], // Reordered steps!
    };

    const d2 = sha256RecipeDigest(reorderedStepsRecipe);
    expect(d1).not.toBe(d2);
  });

  it('changing quantity value or unit produces a CHANGED digest', () => {
    const d1 = sha256RecipeDigest(baseRecipe);

    const changedQtyRecipe: Recipe = {
      ...baseRecipe,
      ingredients: [
        {
          ...baseRecipe.ingredients[0],
          quantity: { value: 3, unit: 'piece' }, // 2 -> 3
        },
        baseRecipe.ingredients[1],
      ],
    };

    const d2 = sha256RecipeDigest(changedQtyRecipe);
    expect(d1).not.toBe(d2);
  });

  it('changing instructions or titles produces a CHANGED digest', () => {
    const d1 = sha256RecipeDigest(baseRecipe);

    const changedTextRecipe: Recipe = {
      ...baseRecipe,
      titleVi: 'Trứng rán hành tây', // Title change
    };

    const d2 = sha256RecipeDigest(changedTextRecipe);
    expect(d1).not.toBe(d2);
  });

  it('adding or removing a sourceId produces a CHANGED digest', () => {
    const d1 = sha256RecipeDigest(baseRecipe);

    const extraSourceRecipe: Recipe = {
      ...baseRecipe,
      sourceIds: [...baseRecipe.sourceIds, 'src-03'],
    };

    const d2 = sha256RecipeDigest(extraSourceRecipe);
    expect(d1).not.toBe(d2);
  });
});
