import { describe, expect, it } from 'vitest';
import { allocateMenu } from '../../src/domain/allocate';
import { validateAllocationResult } from '../../src/domain/contract';
import { aggregateShopping, type ReviewedPackOffer } from '../../src/domain/shopping';
import type { AllocationResult, Ingredient, InventoryLot, MenuSelection, Quantity, Recipe, Source } from '../../src/domain/types';
import { allocation as fixtureAllocation, ingredient as fixtureIngredient,
  lot as fixtureLot, recipe as fixtureRecipe, source as fixtureSource } from '../fixtures/contract';

// Every quantity, label and SKU in this file is synthetic, never a real retail claim.
const q = (value: number, unit: Quantity['unit'] = 'g'): Quantity => ({ value, unit });
const ingredient = (): Ingredient => ({ ...structuredClone(fixtureIngredient), skuId: 'fixture-sku' } as Ingredient);
const source = (): Source => structuredClone(fixtureSource) as Source;
const allocation = (): AllocationResult => structuredClone(fixtureAllocation) as AllocationResult;
const offer = (overrides: Partial<ReviewedPackOffer> = {}): ReviewedPackOffer => ({
  ingredientId: 'fixture-pork', form: 'synthetic', skuId: 'fixture-sku',
  packContent: q(300), retailUnit: 'pack', sourceId: 'fixture-source',
  labelEvidenceRef: 'fixture-label-only', reviewedBy: 'fixture-reviewer',
  reviewedAt: '2026-09-21', ...overrides,
});
const input = (overrides: Partial<Parameters<typeof aggregateShopping>[0]> = {}) => ({
  allocation: allocation(), ingredients: [ingredient()], sources: [source()],
  reviewedPacks: [] as ReviewedPackOffer[],
  eligibleSelectionIds: ['selection-a', 'selection-b'], ...overrides,
});
const success = (value: ReturnType<typeof input>) => {
  const result = aggregateShopping(value);
  if (!result.ok) throw new Error(result.errors.join('; '));
  return result.value;
};
const rejected = (value: ReturnType<typeof input>, text: RegExp) => {
  const result = aggregateShopping(value);
  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.errors.join(' ')).toMatch(text);
};
const menu = (changes: {
  ingredient?: Ingredient; recipe?: Recipe; selections?: MenuSelection[];
  lots?: InventoryLot[];
} = {}): AllocationResult => {
  const ing = changes.ingredient ?? ingredient();
  const recipe = changes.recipe ?? structuredClone(fixtureRecipe) as Recipe;
  const selections = changes.selections ?? [{ schemaVersion: 1 as const,
    selectionId: 'selection-a', recipeId: recipe.id, servings: 4 }];
  const lots = changes.lots ?? [structuredClone(fixtureLot) as InventoryLot];
  const result = allocateMenu({ catalog: { ingredients: [ing], recipes: [recipe], sources: [source()] },
    selections, inventorySnapshot: lots, snapshotId: 'new-snapshot', asOfDate: '2026-09-21' });
  if (!result.ok) throw new Error(result.errors.join('; '));
  return result.value;
};

describe('T08 shopping, synthetic-only projection', () => {
  it('Q04/Q33 copies the ONE T06 total, consumer IDs and untouched v1 exact shortage', () => {
    const original = input();
    const before = structuredClone(original);
    const projected = success(original);
    expect(projected.snapshotId).toBe('snapshot-one');
    expect(projected.lines).toHaveLength(1);
    expect(projected.lines[0]).toMatchObject({ ingredientId: 'fixture-pork',
      requiredTotal: q(1200), assignedFromStock: q(1000), knownShortage: q(200),
      exactNeeded: q(200), consumers: ['selection-a', 'selection-b'],
      buyQuantity: null, packCount: null, expectedSurplus: null, status: 'unresolved-pack' });
    expect(original).toEqual(before);
    expect(validateAllocationResult(original.allocation).ok).toBe(true);
    expect(success(original)).toEqual(projected);
  });

  it('Q11 derives one 300g synthetic pack from 200g missing without rewriting purchaseQuantity', () => {
    const args = input({ reviewedPacks: [offer()] });
    const projected = success(args).lines[0];
    expect(projected).toMatchObject({ knownShortage: q(200), exactNeeded: q(200),
      packCount: 1, buyQuantity: q(300), expectedSurplus: q(100), status: 'pack-rounded' });
    expect(args.allocation.shopping.lines[0].purchaseQuantity).toEqual(q(200));
    expect(success(args).warnings.join(' ')).toMatch(/synthetic|not approved/i);
  });

  it('Q34 keeps safe unknown (even expired) unresolved despite a valid synthetic pack', () => {
    const known: InventoryLot = { ...structuredClone(fixtureLot), stock: { kind: 'known', quantity: q(200) } } as InventoryLot;
    const unknown: InventoryLot = { ...structuredClone(fixtureLot), id: 'lot-unknown',
      stock: { kind: 'unknown' }, expiryDate: '2026-09-20' } as InventoryLot;
    const original = menu({ lots: [known, unknown] });
    expect(original.shopping.lines[0]).toMatchObject({ unknownStock: true, shortage: q(600), purchaseQuantity: null });
    const line = success(input({ allocation: original, eligibleSelectionIds: ['selection-a'],
      reviewedPacks: [offer()] })).lines[0];
    expect(line).toMatchObject({ knownShortage: q(600), unknownStock: true,
      exactNeeded: null, buyQuantity: null, packCount: null,
      expectedSurplus: null, status: 'unresolved-stock' });
  });

  it('distinguishes known zero inventory from zero shortage', () => {
    const zero = { ...structuredClone(fixtureLot), stock: { kind: 'known', quantity: q(0) } } as InventoryLot;
    const missing = success(input({ allocation: menu({ lots: [zero] }),
      eligibleSelectionIds: ['selection-a'] })).lines[0];
    expect(missing).toMatchObject({ exactNeeded: q(800), buyQuantity: null,
      status: 'unresolved-pack' });
    const enough = success(input({ allocation: menu(), eligibleSelectionIds: ['selection-a'] })).lines[0];
    expect(enough).toMatchObject({ exactNeeded: q(0), buyQuantity: q(0), packCount: 0,
      expectedSurplus: q(0), status: 'none-needed' });
  });

  it('Q31 rejects a consumer not explicitly eligible; Q32 accepts a fresh confirmed allocation', () => {
    rejected(input({ eligibleSelectionIds: ['selection-a'] }), /consumer|eligible|selection/i);
    const onlyFirst = menu();
    expect(success(input({ allocation: onlyFirst, eligibleSelectionIds: ['selection-a'] })).lines[0]
      .consumers).toEqual(['selection-a']);
    const selections: MenuSelection[] = [
      { schemaVersion: 1, selectionId: 'selection-a', recipeId: 'fixture-dish', servings: 4 },
      { schemaVersion: 1, selectionId: 'confirmed-drink', recipeId: 'fixture-dish', servings: 2 },
    ];
    const fresh = menu({ selections });
    const confirmed = success(input({ allocation: fresh,
      eligibleSelectionIds: ['selection-a', 'confirmed-drink'] })).lines[0];
    expect(confirmed).toMatchObject({ requiredTotal: q(1200), assignedFromStock: q(1000),
      knownShortage: q(200), consumers: ['selection-a', 'confirmed-drink'] });
    expect(fresh.remaining[0].stock).toEqual({ kind: 'known', quantity: q(0) });
  });

  it('rejects corrupt allocation, missing catalog identity and invalid eligibility', () => {
    const corrupt = allocation(); corrupt.shopping.lines[0].purchaseQuantity = q(300);
    rejected(input({ allocation: corrupt }), /purchaseQuantity|shortage/i);
    rejected(input({ ingredients: [] }), /ingredient/i);
    rejected(input({ ingredients: [ingredient(), ingredient()] }), /duplicate/i);
    rejected(input({ eligibleSelectionIds: ['selection-a', 'selection-a', 'selection-b'] }), /duplicate/i);
    rejected(input({ eligibleSelectionIds: ['selection-a', ''] }), /eligible|blank|selection/i);
    rejected(input({ sources: [{ ...source(), title: '' }] }), /source|title/i);
  });

  it('never substitutes a different form/SKU or selects an ambiguous offer', () => {
    for (const invalid of [offer({ skuId: 'other-sku' }), offer({ form: 'processed' }),
      offer({ labelEvidenceRef: '' }), offer({ sourceId: 'missing-source' }),
      offer({ reviewedBy: '' })]) {
      const line = success(input({ reviewedPacks: [invalid] })).lines[0];
      expect(line.buyQuantity).toBeNull();
      expect(line.status).toBe('unresolved-pack');
      expect(line.reason).toBeTruthy();
    }
    const ambiguous = success(input({ reviewedPacks: [offer(), offer()] })).lines[0];
    expect(ambiguous.status).toBe('unresolved-pack');
    expect(ambiguous.buyQuantity).toBeNull();
    rejected(input({ reviewedPacks: [offer({ ingredientId: 'not-in-menu' })] }), /orphan|ingredient|offer/i);
    rejected(input({ reviewedPacks: [offer({ ingredientId: '' })] }), /ingredient|identity|offer/i);
  });

  it('Q10 never merges distinct ingredient IDs even with identical SKU or purchase group', () => {
    const first = ingredient(); const second = { ...ingredient(), id: 'fixture-other',
      nameVi: 'Nguyên liệu giả lập B', aliases: ['Nguyên liệu kiểm thử B'],
      purchaseGroupId: first.purchaseGroupId };
    const r1 = structuredClone(fixtureRecipe) as Recipe;
    const r2 = { ...structuredClone(fixtureRecipe), id: 'fixture-dish-b',
      ingredients: [{ ...structuredClone(fixtureRecipe.ingredients[0]), ingredientId: second.id }] } as Recipe;
    const selections: MenuSelection[] = [
      { schemaVersion: 1, selectionId: 'first', recipeId: r1.id, servings: 4 },
      { schemaVersion: 1, selectionId: 'second', recipeId: r2.id, servings: 4 },
    ];
    const lots = [ { ...structuredClone(fixtureLot), stock: { kind: 'known', quantity: q(0) } },
      { ...structuredClone(fixtureLot), id: 'lot-b', ingredientId: second.id,
        stock: { kind: 'known', quantity: q(0) } } ] as InventoryLot[];
    const generated = allocateMenu({ catalog: { ingredients: [first, second], recipes: [r1, r2], sources: [source()] },
      selections, inventorySnapshot: lots, snapshotId: 'two-ids', asOfDate: '2026-09-21' });
    if (!generated.ok) throw new Error(generated.errors.join('; '));
    const result = success(input({ allocation: generated.value, ingredients: [first, second],
      eligibleSelectionIds: ['first', 'second'] }));
    expect(result.lines.map(line => line.ingredientId)).toEqual([first.id, second.id]);
    expect(result.lines.map(line => line.knownShortage.value)).toEqual([800, 800]);
  });

  it('normalizes trusted g/kg and ml/l but cannot convert across dimensions', () => {
    expect(success(input({ reviewedPacks: [offer({ packContent: q(0.3, 'kg') })] })).lines[0])
      .toMatchObject({ packCount: 1, buyQuantity: q(300), expectedSurplus: q(100) });
    const volumeIngredient = ingredient(); volumeIngredient.defaultUnit = 'ml';
    volumeIngredient.allowedUnits = ['ml', 'l'];
    const volumeRecipe = structuredClone(fixtureRecipe) as Recipe;
    volumeRecipe.ingredients[0].quantity = q(800, 'ml');
    const volumeLot = { ...structuredClone(fixtureLot), stock: { kind: 'known', quantity: q(0, 'ml') } } as InventoryLot;
    const volume = success(input({ allocation: menu({ ingredient: volumeIngredient,
      recipe: volumeRecipe, lots: [volumeLot] }), ingredients: [volumeIngredient],
      eligibleSelectionIds: ['selection-a'],
      reviewedPacks: [offer({ packContent: q(1, 'l') })] })).lines[0];
    expect(volume).toMatchObject({ exactNeeded: q(800, 'ml'), buyQuantity: q(1000, 'ml'),
      expectedSurplus: q(200, 'ml'), packCount: 1 });
    for (const unit of ['piece', 'ml', 'pack'] as const) {
      const line = success(input({ reviewedPacks: [offer({ packContent: q(3, unit) })] })).lines[0];
      expect(line.buyQuantity).toBeNull();
    }
  });

  it('rejects unsafe, fractional or nonpositive package arithmetic without underbuying', () => {
    for (const value of [0, -1, NaN, Infinity]) {
      const line = success(input({ reviewedPacks: [offer({ packContent: q(value) })] })).lines[0];
      expect(line.buyQuantity).toBeNull();
      expect(line.status).toBe('unresolved-pack');
    }
    expect(success(input({ reviewedPacks: [offer({ packContent: q(300.5) })] })).lines[0]
      .status).toBe('unresolved-precision');
    const fractional = allocation();
    fractional.perDish[1].lines[0].requiredTotal.value = 400.5;
    fractional.perDish[1].lines[0].shortage.value = 200.5;
    fractional.perDish[1].lines[0].purchaseQuantity = q(200.5);
    fractional.shopping.lines[0].requiredTotal.value = 1200.5;
    fractional.shopping.lines[0].shortage.value = 200.5;
    fractional.shopping.lines[0].purchaseQuantity = q(200.5);
    expect(validateAllocationResult(fractional).ok).toBe(true);
    const line = success(input({ allocation: fractional, reviewedPacks: [offer()] })).lines[0];
    expect(line).toMatchObject({ knownShortage: q(200.5), exactNeeded: q(200.5),
      status: 'unresolved-precision', buyQuantity: null });
    const maximumPack = success(input({ reviewedPacks: [offer({ packContent: q(Number.MAX_SAFE_INTEGER) })] })).lines[0];
    expect(maximumPack).toMatchObject({ status: 'pack-rounded', packCount: 1,
      buyQuantity: q(Number.MAX_SAFE_INTEGER), expectedSurplus: q(Number.MAX_SAFE_INTEGER - 200) });
    const overflow = allocation();
    overflow.inventorySnapshot[0].stock = { kind: 'known', quantity: q(0) };
    overflow.remaining[0].stock = { kind: 'known', quantity: q(0) };
    overflow.perDish = [{ selectionId: 'selection-a', lines: [{
      ingredientId: 'fixture-pork', requiredTotal: q(Number.MAX_SAFE_INTEGER),
      assignedFromStock: q(0), shortage: q(Number.MAX_SAFE_INTEGER),
      unknownStock: false, purchaseQuantity: q(Number.MAX_SAFE_INTEGER),
      consumers: ['selection-a'], assignments: [],
    }] }];
    overflow.shopping.lines = [{ ingredientId: 'fixture-pork',
      requiredTotal: q(Number.MAX_SAFE_INTEGER), assignedFromStock: q(0),
      shortage: q(Number.MAX_SAFE_INTEGER), unknownStock: false,
      purchaseQuantity: q(Number.MAX_SAFE_INTEGER), consumers: ['selection-a'] }];
    expect(validateAllocationResult(overflow).ok).toBe(true);
    const tooLarge = success(input({ allocation: overflow,
      eligibleSelectionIds: ['selection-a'], reviewedPacks: [offer({ packContent: q(2) })] })).lines[0];
    expect(tooLarge).toMatchObject({ status: 'unresolved-precision', buyQuantity: null });
  });
});
