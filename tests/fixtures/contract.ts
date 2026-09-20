// Synthetic numeric fixtures only: NOT a recipe, food-safety approval, or licensed content.
export const source = {
  schemaVersion: 1, id: 'fixture-source', title: 'Synthetic test reference',
  url: 'https://example.invalid/fixture', rightsStatus: 'unknown', rightsEvidence: null,
};

export const ingredient = {
  schemaVersion: 1, id: 'fixture-pork', nameVi: 'Nguyên liệu giả lập',
  aliases: ['Nguyên liệu kiểm thử'], category: 'test', defaultUnit: 'g',
  allowedUnits: ['g', 'kg'], form: 'synthetic', allergenStatus: 'unknown', allergenTags: [],
  purchaseGroupId: 'fixture-pork', edibleYield: { kind: 'unknown' },
  nutritionRef: null, storageHints: [], sourceIds: [],
};

export const recipe = {
  schemaVersion: 1, id: 'fixture-dish', titleVi: 'Món số liệu giả lập', status: 'fixture',
  sourceIds: [], mealTypes: ['lunch'], baseServings: 4, minServings: 2, maxServings: 6,
  prepMinutes: 1, cookMinutes: 1, requiredEquipment: [],
  ingredients: [{ ingredientId: 'fixture-pork', quantity: { value: 800, unit: 'g' }, role: 'main', required: true, scaling: 'linear' }],
  steps: [
    { id: 'prep', titleVi: 'Bước giả lập A', dependsOn: [], activeMinutes: 1, equipment: [] },
    { id: 'cook', titleVi: 'Bước giả lập B', dependsOn: ['prep'], activeMinutes: 1, equipment: [] },
  ],
  nutrition: { status: 'unknown' }, reviewedBy: null, reviewedAt: null, safetyReview: null,
};

export const selections = [
  { schemaVersion: 1, selectionId: 'selection-a', recipeId: 'fixture-dish', servings: 4 },
  { schemaVersion: 1, selectionId: 'selection-b', recipeId: 'fixture-dish', servings: 4,
    overrides: { 'fixture-pork': { value: 400, unit: 'g' } } },
];

export const lot = {
  schemaVersion: 1, id: 'lot-a', ingredientId: 'fixture-pork',
  stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } },
  form: 'synthetic', safetyStatus: 'safe',
};

export const allocation = {
  schemaVersion: 1, snapshotId: 'snapshot-one', inventorySnapshot: [lot],
  perDish: [
    { selectionId: 'selection-a', lines: [{ ingredientId: 'fixture-pork',
      requiredTotal: { value: 800, unit: 'g' }, assignedFromStock: { value: 800, unit: 'g' },
      shortage: { value: 0, unit: 'g' }, unknownStock: false,
      purchaseQuantity: { value: 0, unit: 'g' }, consumers: ['selection-a'],
      assignments: [{ lotId: 'lot-a', quantity: { value: 800, unit: 'g' } }],
    }] },
    { selectionId: 'selection-b', lines: [{ ingredientId: 'fixture-pork',
      requiredTotal: { value: 400, unit: 'g' }, assignedFromStock: { value: 200, unit: 'g' },
      shortage: { value: 200, unit: 'g' }, unknownStock: false,
      purchaseQuantity: { value: 200, unit: 'g' }, consumers: ['selection-b'],
      assignments: [{ lotId: 'lot-a', quantity: { value: 200, unit: 'g' } }],
    }] },
  ],
  shopping: { schemaVersion: 1, snapshotId: 'snapshot-one', lines: [{
    ingredientId: 'fixture-pork', requiredTotal: { value: 1200, unit: 'g' },
    assignedFromStock: { value: 1000, unit: 'g' }, shortage: { value: 200, unit: 'g' },
    unknownStock: false, purchaseQuantity: { value: 200, unit: 'g' },
    consumers: ['selection-a', 'selection-b'],
  }] },
  remaining: [{ ...lot, stock: { kind: 'known', quantity: { value: 0, unit: 'g' } } }],
  warnings: [],
};
