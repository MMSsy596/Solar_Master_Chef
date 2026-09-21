import { describe, expect, it } from 'vitest';
import { allocateMenu, type AllocateInput } from '../../src/domain/allocate';
import { validateAllocationResult, validateBundle } from '../../src/domain/contract';
import type { ContractBundle, Ingredient, InventoryLot, MenuSelection, Quantity, Recipe, Source } from '../../src/domain/types';
import { ingredient as baseIngredient, lot as baseLot, recipe as baseRecipe, source as baseSource } from '../fixtures/contract';

// All records below are synthetic numeric test fixtures, NOT edible recipes or safety claims.
const ingredient = (): Ingredient => structuredClone(baseIngredient) as unknown as Ingredient;
const recipe = (): Recipe => structuredClone(baseRecipe) as unknown as Recipe;
const source = (): Source => structuredClone(baseSource) as unknown as Source;
const lot = (id = 'lot-a', value = 1000, unit: Quantity['unit'] = 'g'): InventoryLot => ({
  ...structuredClone(baseLot) as unknown as InventoryLot, id,
  stock: { kind: 'known', quantity: { value, unit } },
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
  const result = allocateMenu(data);
  if (!result.ok) throw new Error(result.errors.join('; '));
  expect(validateAllocationResult(result.value)).toMatchObject({ ok: true });
  expect(validateBundle({ ...data.catalog, selections: data.selections,
    lots: data.inventorySnapshot, allocation: result.value })).toMatchObject({ ok: true });
  return result.value;
};
const quantity = (value: number, unit: Quantity['unit'] = 'g'): Quantity => ({ value, unit });

describe('T06 deterministic stock allocation', () => {
  it('Q01 allocates 800g of 1kg, retains 200g and buys zero', () => {
    const data = input({ inventorySnapshot: [lot('lot-a', 1, 'kg')] });
    const result = allocated(data);
    expect(result.snapshotId).toBe('snapshot-v1');
    expect(result.shopping.snapshotId).toBe('snapshot-v1');
    expect(result.perDish[0].lines[0]).toMatchObject({
      requiredTotal: quantity(800), assignedFromStock: quantity(800),
      shortage: quantity(0), purchaseQuantity: quantity(0), unknownStock: false,
      consumers: ['selection-a'], assignments: [{ lotId: 'lot-a', quantity: quantity(800) }],
    });
    expect(result.remaining[0].stock).toEqual({ kind: 'known', quantity: quantity(0.2, 'kg') });
    expect(result.inventorySnapshot).toEqual(data.inventorySnapshot);
  });

  it('Q03 reports exact 200g shortage for 1200g required against 1000g, never sufficient', () => {
    const c = catalog(); c.recipes[0].ingredients[0].quantity.value = 1200;
    const result = allocated(input({ catalog: c }));
    expect(result.perDish[0].lines[0]).toMatchObject({ assignedFromStock: quantity(1000),
      shortage: quantity(200), purchaseQuantity: quantity(200) });
    expect(result.shopping.lines[0]).toMatchObject({ requiredTotal: quantity(1200),
      assignedFromStock: quantity(1000), shortage: quantity(200), purchaseQuantity: quantity(200) });
  });

  it('Q04 Q33 two menu occurrences share one 1kg lot without double allocation', () => {
    const result = allocated(input({ selections: [selection('first'), selection('second', 2)] }));
    expect(result.perDish.map(d => [d.selectionId, d.lines[0].assignedFromStock.value,
      d.lines[0].shortage.value])).toEqual([['first', 800, 0], ['second', 200, 200]]);
    expect(result.shopping.lines).toMatchObject([{ ingredientId: 'fixture-pork',
      requiredTotal: quantity(1200), assignedFromStock: quantity(1000),
      shortage: quantity(200), purchaseQuantity: quantity(200),
      consumers: ['first', 'second'] }]);
    expect(result.remaining[0].stock).toEqual({ kind: 'known', quantity: quantity(0) });
  });

  it('Q05 Q06 recomputes edited and removed menu from ORIGINAL stock, not old remaining', () => {
    const original = input({ selections: [selection('first'), selection('second', 2)] });
    const first = allocated(original);
    expect(first.remaining[0].stock).toEqual({ kind: 'known', quantity: quantity(0) });
    const edited = allocated({ ...original, selections: [selection('first', 2)] });
    const removed = allocated({ ...original, selections: [selection('second', 2)] });
    expect(edited.remaining[0].stock).toEqual({ kind: 'known', quantity: quantity(600) });
    expect(removed.remaining[0].stock).toEqual({ kind: 'known', quantity: quantity(600) });
    expect(allocated(original)).toEqual(first);
    expect(original.inventorySnapshot[0].stock).toEqual({ kind: 'known', quantity: quantity(1000) });
  });

  it('Q07 Q34 never translates safe unknown stock to zero or a final purchase amount', () => {
    const uncertain = lot(); uncertain.stock = { kind: 'unknown' };
    const result = allocated(input({ inventorySnapshot: [uncertain] }));
    expect(result.perDish[0].lines[0]).toMatchObject({ assignedFromStock: quantity(0),
      shortage: quantity(800), unknownStock: true, purchaseQuantity: null });
    expect(result.shopping.lines[0]).toMatchObject({ unknownStock: true, purchaseQuantity: null });
    expect(result.remaining[0].stock).toEqual({ kind: 'unknown' });
    expect(result.warnings.join(' ')).toMatch(/unknown|confirm|unresolved/i);
  });

  it('Q08 known zero means exact full shortage; negative, NaN and Infinity stock fail', () => {
    expect(allocated(input({ inventorySnapshot: [lot('zero', 0)] })).shopping.lines[0])
      .toMatchObject({ shortage: quantity(800), unknownStock: false, purchaseQuantity: quantity(800) });
    for (const value of [-1, NaN, Infinity, -Infinity]) {
      const result = allocateMenu(input({ inventorySnapshot: [lot('bad', value)] }));
      expect(result.ok, String(value)).toBe(false);
    }
  });

  it('Q18 excludes expired, unsafe and safety-unknown lots, preserving them intact', () => {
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

  it('Q26 consumes earliest expiry first, then lexical lot ID regardless of input order', () => {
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

  it('rejects duplicate selection IDs, missing recipes and duplicate physical lot IDs', () => {
    expect(allocateMenu(input({ selections: [selection('same'), selection('same')] }).ok).toBe(false);
    expect(allocateMenu(input({ selections: [selection('missing', 4, 'missing-recipe')] }).ok).toBe(false);
    expect(allocateMenu(input({ inventorySnapshot: [lot(), lot()] }).ok).toBe(false);
  });

  it('rejects mismatched form, unsupported quantity units and cross-dimension stock', () => {
    expect(allocateMenu(input({ inventorySnapshot: [{ ...lot(), form: 'cooked' }] }).ok).toBe(false);
    expect(allocateMenu(input({ inventorySnapshot: [lot('bad-unit', 1, 'ml')] }).ok).toBe(false);
    expect(allocateMenu(input({ inventorySnapshot: [lot('bad-piece', 1, 'piece')] }).ok).toBe(false);
    const c = catalog(); c.recipes[0].ingredients[0].quantity.unit = 'ml';
    expect(allocateMenu(input({ catalog: c }).ok).toBe(false);
  });

  it('blocks every unresolved review quantity, then uses ONLY an explicit reviewed-line override', () => {
    const c = catalog();
    const secondary = ingredient(); secondary.id = 'fixture-review'; secondary.nameVi = 'Dữ liệu thử B';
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
    expect(allocateMenu(input({ catalog: c, selections: [selection('selection-a', 4,
      'fixture-dish', { 'fixture-review': quantity(0) })] })).ok).toBe(false);
  });

  it('rejects contradictory main overrides instead of re-scaling a chosen serving count', () => {
    expect(allocateMenu(input({ selections: [selection('selection-a', 4, 'fixture-dish',
      { 'fixture-pork': quantity(500) })] })).ok).toBe(false);
    const result = allocated(input({ selections: [selection('selection-a', 4, 'fixture-dish',
      { 'fixture-pork': quantity(0.8, 'kg') })] }));
    expect(result.shopping.lines[0].requiredTotal).toEqual(quantity(800));
  });

  it('Q27 rejects malformed dates, invalid servings, quantities and snapshot IDs without exceptions', () => {
    for (const badDate of ['2026-02-30', '2026-09-21T01:00:00Z', '', '21-09-2026']) {
      expect(allocateMenu(input({ asOfDate: badDate })).ok).toBe(false);
    }
    expect(allocateMenu(input({ snapshotId: ' ' })).ok).toBe(false);
    for (const servings of [0, -1, 1.5, NaN, Infinity, Number.MAX_VALUE]) {
      expect(allocateMenu(input({ selections: [selection('bad', servings)] })).ok).toBe(false);
    }
    for (const value of [-5, 0, NaN, Infinity]) {
      const c = catalog(); c.recipes[0].ingredients[0].quantity.value = value;
      expect(allocateMenu(input({ catalog: c })).ok).toBe(false);
    }
  });

  it('Q31 Q32 includes a drink ONLY when explicitly selected, then recomputes shared stock', () => {
    const c = catalog(); const drink = recipe();
    drink.id = 'fixture-drink'; drink.titleVi = 'Đồ uống giả lập'; drink.mealTypes = ['drink'];
    drink.ingredients[0].quantity = quantity(400);
    c.recipes.push(drink);
    const unselected = allocated(input({ catalog: c }));
    expect(unselected.shopping.lines[0].requiredTotal).toEqual(quantity(800));
    const selectedDrink = allocated(input({ catalog: c,
      selections: [selection('dish'), selection('drink', 4, 'fixture-drink')] }));
    expect(selectedDrink.shopping.lines[0]).toMatchObject({
      requiredTotal: quantity(1200), assignedFromStock: quantity(1000),
      shortage: quantity(200), purchaseQuantity: quantity(200), consumers: ['dish', 'drink'],
    });
    expect(selectedDrink.remaining[0].stock).toEqual({ kind: 'known', quantity: quantity(0) });
  });

  it('preserves caller input and is deterministic over repeated runs and many stock quantities', () => {
    const original = input(); const before = structuredClone(original);
    const first = allocated(original);
    for (let n = 0; n <= 1200; n += 75) {
      const data = input({ inventorySnapshot: [lot('lot-a', n)] });
      const value = allocated(data);
      const line = value.perDish[0].lines[0];
      expect(line.assignedFromStock.value + line.shortage.value).toBe(800);
      expect(line.assignedFromStock.value).toBeLessThanOrEqual(n);
      expect(line.assignedFromStock.value).toBeGreaterThanOrEqual(0);
      expect(line.shortage.value).toBeGreaterThanOrEqual(0);
      expect(value.remaining[0].stock.kind).toBe('known');
    }
    expect(allocated(original)).toEqual(first);
    expect(original).toEqual(before);
  });
});
