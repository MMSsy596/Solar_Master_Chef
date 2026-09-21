import { describe, expect, it } from 'vitest';
import { allocateMenu, type AllocateInput } from '../../src/domain/allocate';
import { validateAllocationResult, validateBundle } from '../../src/domain/contract';
import type { ContractBundle, Ingredient, InventoryLot, MenuSelection, Quantity, Recipe, Source } from '../../src/domain/types';
import { ingredient as baseIngredient, lot as baseLot, recipe as baseRecipe, source as baseSource } from '../fixtures/contract';

// Synthetic numeric data only. No recipe, allergen, food safety or licensing assertion.
const ingredient = (): Ingredient => structuredClone(baseIngredient) as unknown as Ingredient;
const recipe = (): Recipe => structuredClone(baseRecipe) as unknown as Recipe;
const source = (): Source => structuredClone(baseSource) as unknown as Source;
const quantity = (value: number, unit: Quantity['unit'] = 'g'): Quantity => ({ value, unit });
const lot = (id = 'lot-a', value = 1000, unit: Quantity['unit'] = 'g'): InventoryLot => ({
  ...(structuredClone(baseLot) as unknown as InventoryLot), id,
  stock: { kind: 'known', quantity: quantity(value, unit) },
});
const selection = (selectionId = 'selection-a', servings = 4, recipeId = 'fixture-dish',
  overrides?: Record<string, Quantity>): MenuSelection => ({
  schemaVersion: 1, selectionId, recipeId, servings, ...(overrides ? { overrides } : {}),
});
const catalog = (): Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'> => ({
  ingredients: [ingredient()], recipes: [recipe()], sources: [source()],
});
const input = (changes: Partial<AllocateInput> = {}): AllocateInput => ({
  catalog: catalog(), selections: [selection()], inventorySnapshot: [lot()],
  snapshotId: 'snapshot-v1', asOfDate: '2026-09-21', ...changes,
});
const allocated = (data: AllocateInput) => {
  const outcome = allocateMenu(data);
  if (!outcome.ok) throw new Error(outcome.errors.join('; '));
  expect(validateAllocationResult(outcome.value)).toMatchObject({ ok: true });
  expect(validateBundle({ ...data.catalog, selections: data.selections,
    lots: data.inventorySnapshot, allocation: outcome.value })).toMatchObject({ ok: true });
  return outcome.value;
};
const rejected = (data: AllocateInput) => expect(allocateMenu(data).ok).toBe(false);

describe('T06 deterministic inventory allocation', () => {
  it('Q01 allocates 800g from a 1kg lot, retains 200g, purchases zero', () => {
    const data = input({ inventorySnapshot: [lot('lot-a', 1, 'kg')] });
    const result = allocated(data);
    expect(result.snapshotId).toBe('snapshot-v1');
    expect(result.shopping.snapshotId).toBe('snapshot-v1');
    expect(result.perDish[0].lines[0]).toMatchObject({ requiredTotal: quantity(800),
      assignedFromStock: quantity(800), shortage: quantity(0), purchaseQuantity: quantity(0),
      unknownStock: false, consumers: ['selection-a'],
      assignments: [{ lotId: 'lot-a', quantity: quantity(800) }],
    });
    expect(result.remaining[0].stock).toEqual({ kind: 'known', quantity: quantity(0.2, 'kg') });
    expect(result.inventorySnapshot).toEqual(data.inventorySnapshot);
  });

  it('Q03 reports 200g known shortage for 1200g against 1000g', () => {
    const c = catalog(); c.recipes[0].ingredients[0].quantity.value = 1200;
    const result = allocated(input({ catalog: c }));
    expect(result.perDish[0].lines[0]).toMatchObject({ assignedFromStock: quantity(1000),
      shortage: quantity(200), purchaseQuantity: quantity(200) });
    expect(result.shopping.lines[0]).toMatchObject({ requiredTotal: quantity(1200),
      assignedFromStock: quantity(1000), shortage: quantity(200), purchaseQuantity: quantity(200) });
  });

  it('Q04 Q33 allocates two selections without double consumption and reconciles shopping', () => {
    const result = allocated(input({ selections: [selection('first'), selection('second', 2)] }));
    expect(result.perDish.map(d => [d.selectionId, d.lines[0].assignedFromStock.value,
      d.lines[0].shortage.value])).toEqual([['first', 800, 0], ['second', 200, 200]]);
    expect(result.shopping.lines).toMatchObject([{ ingredientId: 'fixture-pork',
      requiredTotal: quantity(1200), assignedFromStock: quantity(1000),
      shortage: quantity(200), purchaseQuantity: quantity(200), consumers: ['first', 'second'] }]);
    expect(result.remaining[0].stock).toEqual({ kind: 'known', quantity: quantity(0) });
  });

  it('Q05 Q06 editing or removing menu recomputes from ORIGINAL snapshot on every run', () => {
    const original = input({ selections: [selection('first'), selection('second', 2)] });
    const first = allocated(original);
    const edited = allocated({ ...original, selections: [selection('first', 2)] });
    const removed = allocated({ ...original, selections: [selection('second', 2)] });
    expect(first.remaining[0].stock).toEqual({ kind: 'known', quantity: quantity(0) });
    expect(edited.remaining[0].stock).toEqual({ kind: 'known', quantity: quantity(600) });
    expect(removed.remaining[0].stock).toEqual({ kind: 'known', quantity: quantity(600) });
    expect(allocated(original)).toEqual(first);
    expect(original.inventorySnapshot[0].stock).toEqual({ kind: 'known', quantity: quantity(1000) });
  });

  it('Q07 Q34 unknown safe stock is unresolved, never a zero-stock purchase assertion', () => {
    const uncertain = lot(); uncertain.stock = { kind: 'unknown' };
    const result = allocated(input({ inventorySnapshot: [uncertain] }));
    expect(result.perDish[0].lines[0]).toMatchObject({ assignedFromStock: quantity(0),
      shortage: quantity(800), unknownStock: true, purchaseQuantity: null });
    expect(result.shopping.lines[0]).toMatchObject({ unknownStock: true, purchaseQuantity: null });
    expect(result.remaining[0].stock).toEqual({ kind: 'unknown' });
    expect(result.warnings.join(' ')).toMatch(/unknown|confirm|unresolved/i);
  });

  it('Q08 known zero is full shortage; invalid stock values are rejected', () => {
    expect(allocated(input({ inventorySnapshot: [lot('zero', 0)] })).shopping.lines[0])
      .toMatchObject({ shortage: quantity(800), unknownStock: false, purchaseQuantity: quantity(800) });
    for (const value of [-1, NaN, Infinity, -Infinity]) rejected(input({ inventorySnapshot: [lot('bad', value)] }));
  });

  it('Q18 excludes expired, unsafe and safety-unknown lots, including a date-boundary check', () => {
    const old = { ...lot('old', 300), expiryDate: '2026-09-20' };
    const unsafe = { ...lot('unsafe', 500), safetyStatus: 'unsafe' as const };
    const uncertain = { ...lot('uncertain', 500), safetyStatus: 'unknown' as const };
    const safe = { ...lot('safe', 250), expiryDate: '2026-09-21' };
    const result = allocated(input({ inventorySnapshot: [old, unsafe, uncertain, safe] }));
    expect(result.perDish[0].lines[0]).toMatchObject({ assignedFromStock: quantity(250),
      shortage: quantity(550), purchaseQuantity: quantity(550), unknownStock: false });
    expect(result.perDish[0].lines[0].assignments.map(a => a.lotId)).toEqual(['safe']);
    expect(result.remaining.map(l => l.stock)).toEqual([old.stock, unsafe.stock, uncertain.stock,
      { kind: 'known', quantity: quantity(0) }]);
    expect(result.warnings.join(' ')).toMatch(/expir|safety|exclud/i);
  });

  it('Q26 uses earliest expiry then lot ID, independent of inventory array order', () => {
    const a = { ...lot('a', 150), expiryDate: '2026-09-23' };
    const b = { ...lot('b', 400), expiryDate: '2026-09-22' };
    const c = { ...lot('c', 500), expiryDate: '2026-09-22' };
    const result = allocated(input({ inventorySnapshot: [a, c, b] }));
    expect(result.perDish[0].lines[0].assignments).toEqual([
      { lotId: 'b', quantity: quantity(400) }, { lotId: 'c', quantity: quantity(400) },
    ]);
    expect(result.remaining.map(l => [l.id, l.stock])).toEqual([
      ['a', a.stock], ['c', { kind: 'known', quantity: quantity(100) }]],
      ['b', { kind: 'known', quantity: quantity(0) }],
    ]);
  });

  it('rejects duplicate selections, missing recipes and duplicate physical lot IDs', () => {
    rejected(input({ selections: [selection('same'), selection('same')] }));
    rejected(input({ selections: [selection('missing', 4, 'missing-recipe')] }));
    rejected(input({ inventorySnapshot: [lot(), lot()] }));
  });

  it('rejects form mismatch, stock dimensions and incompatible recipe quantities', () => {
    rejected(input({ inventorySnapshot: [{ ...lot(), form: 'cooked' }] }));
    rejected(input({ inventorySnapshot: [lot('volume', 1, 'ml')] }));
    rejected(input({ inventorySnapshot: [lot('piece', 1, 'piece')] }));
    const c = catalog(); c.recipes[0].ingredients[0].quantity.unit = 'ml';
    rejected(input({ catalog: c }));
  });

  it('rejects unresolved review ingredients but accepts explicit review-line quantities', () => {
    const c = catalog(); const secondary = ingredient();
    secondary.id = 'fixture-review'; secondary.nameVi = 'Dữ liệu thử B';
    secondary.aliases = ['Thử nghiệm phụ']; secondary.purchaseGroupId = secondary.id;
    c.ingredients.push(secondary);
    c.recipes[0].ingredients.push({ ingredientId: secondary.id, quantity: quantity(4),
      role: 'seasoning', required: true, scaling: 'review' });
    const unresolved = allocateMenu(input({ catalog: c }));
    expect(unresolved.ok).toBe(false);
    if (!unresolved.ok) expect(unresolved.errors.join(' ')).toMatch(/review|confirm|unresolved/i);
    const resolved = allocated(input({ catalog: c,
      selections: [selection('selection-a', 4, 'fixture-dish', { 'fixture-review': quantity(7) })],
      inventorySnapshot: [lot(), { ...lot('review-lot', 10), ingredientId: 'fixture-review' }],
    }));
    expect(resolved.perDish[0].lines.find(l => l.ingredientId === secondary.id))
      .toMatchObject({ requiredTotal: quantity(7), assignedFromStock: quantity(7) });
    rejected(input({ catalog: c, selections: [selection('selection-a', 4,
      'fixture-dish', { 'fixture-review': quantity(0) })] }));
  });

  it('rejects inconsistent main override instead of changing explicitly chosen servings', () => {
    rejected(input({ selections: [selection('selection-a', 4, 'fixture-dish',
      { 'fixture-pork': quantity(500) })] }));
    const result = allocated(input({ selections: [selection('selection-a', 4, 'fixture-dish',
      { 'fixture-pork': quantity(0.8, 'kg') })] }));
    expect(result.shopping.lines[0].requiredTotal).toEqual(quantity(800));
  });

  it('Q27 rejects malformed dates, invalid servings, snapshot and recipe quantities', () => {
    for (const badDate of ['2026-02-30', '2026-09-21T01:00:00Z', '', '21-09-2026'])
      rejected(input({ asOfDate: badDate }));
    rejected(input({ snapshotId: ' ' }));
    for (const servings of [0, -1, 1.5, NaN, Infinity, Number.MAX_VALUE])
      rejected(input({ selections: [selection('bad', servings)] }));
    for (const value of [-5, 0, NaN, Infinity]) {
      const c = catalog(); c.recipes[0].ingredients[0].quantity.value = value;
      rejected(input({ catalog: c }));
    }
  });

  it('Q31 Q32 only explicitly selected drink consumes a shared ingredient', () => {
    const c = catalog(); const drink = recipe();
    drink.id = 'fixture-drink'; drink.titleVi = 'Đồ uống giả lập'; drink.mealTypes = ['drink'];
    drink.ingredients[0].quantity = quantity(400); c.recipes.push(drink);
    expect(allocated(input({ catalog: c })).shopping.lines[0].requiredTotal).toEqual(quantity(800));
    const selectedDrink = allocated(input({ catalog: c,
      selections: [selection('dish'), selection('drink', 4, 'fixture-drink')] }));
    expect(selectedDrink.shopping.lines[0]).toMatchObject({ requiredTotal: quantity(1200),
      assignedFromStock: quantity(1000), shortage: quantity(200),
      purchaseQuantity: quantity(200), consumers: ['dish', 'drink'] });
    expect(selectedDrink.remaining[0].stock).toEqual({ kind: 'known', quantity: quantity(0) });
  });

  it('does not mutate inputs and preserves per-lot/line conservation for repeated numeric cases', () => {
    const original = input(); const before = structuredClone(original);
    const first = allocated(original);
    for (let n = 0; n <= 1200; n += 75) {
      const result = allocated(input({ inventorySnapshot: [lot('lot-a', n)] }));
      const line = result.perDish[0].lines[0];
      expect(line.assignedFromStock.value + line.shortage.value).toBe(800);
      expect(line.assignedFromStock.value).toBeLessThanOrEqual(n);
      expect(line.assignedFromStock.value).toBeGreaterThanOrEqual(0);
      expect(line.shortage.value).toBeGreaterThanOrEqual(0);
      expect(result.remaining[0].stock.kind).toBe('known');
    }
    expect(allocated(original)).toEqual(first);
    expect(original).toEqual(before);
  });
});
