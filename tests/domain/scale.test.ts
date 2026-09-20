import { describe, expect, it } from 'vitest';
import { scaleRecipe } from '../../src/domain/scale';
import type { Recipe } from '../../src/domain/types';
import { recipe as sourceRecipe } from '../fixtures/contract';

const fixture = (): Recipe => ({
  ...structuredClone(sourceRecipe),
  status: 'fixture',
  mealTypes: ['lunch'],
  ingredients: [
    { ingredientId: 'fixture-pork', quantity: { value: 800, unit: 'g' }, role: 'main', required: true, scaling: 'linear' },
    { ingredientId: 'fixture-veg', quantity: { value: 100, unit: 'g' }, role: 'secondary', required: true, scaling: 'linear' },
    { ingredientId: 'fixture-fixed', quantity: { value: 2, unit: 'piece' }, role: 'secondary', required: true, scaling: 'fixed' },
    { ingredientId: 'fixture-seasoning', quantity: { value: 4, unit: 'g' }, role: 'seasoning', required: true, scaling: 'review' },
  ],
  nutrition: { status: 'unknown' },
} as Recipe);

const succeeded = (target: Parameters<typeof scaleRecipe>[1]) => {
  const result = scaleRecipe(fixture(), target);
  if (!result.ok) throw new Error(result.errors.join('; '));
  return result.value;
};

describe('T05 deterministic portion engine — Q02/Q14/Q27', () => {
  it('scales 4 to 5 servings with linear factor 1.25, fixed unchanged and review null', () => {
    const scaled = succeeded({ servings: 5 });
    expect(scaled.servings).toBe(5);
    expect(scaled.factor).toBe(1.25);
    expect(scaled.ingredients.map(i => [i.ingredientId, i.quantity, i.requiresReview])).toEqual([
      ['fixture-pork', { value: 1000, unit: 'g' }, false],
      ['fixture-veg', { value: 125, unit: 'g' }, false],
      ['fixture-fixed', { value: 2, unit: 'piece' }, false],
      ['fixture-seasoning', null, true],
    ]);
    expect(scaled.warnings.join(' ')).toMatch(/review|confirm/i);
  });

  it('derives exactly 5 servings from an 800g main override to 1000g', () => {
    const scaled = succeeded({ ingredientOverride: { ingredientId: 'fixture-pork', quantity: { value: 1, unit: 'kg' } } });
    expect(scaled.factor).toBe(1.25);
    expect(scaled.servings).toBe(5);
    expect(scaled.ingredients[0].quantity).toEqual({ value: 1000, unit: 'g' });
  });

  it('preserves baseline recipe, unknown nutrition and unmultiplied time', () => {
    const source = fixture();
    const before = structuredClone(source);
    const first = scaleRecipe(source, { servings: 5 });
    const second = scaleRecipe(source, { servings: 5 });
    expect(first).toEqual(second);
    expect(source).toEqual(before);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.value.prepMinutes).toBe(source.prepMinutes);
    expect(first.value.cookMinutes).toBe(source.cookMinutes);
    expect(first.value.nutritionStatus).toBe('unknown');
    expect(first.value.warnings.join(' ')).toMatch(/time|duration|estimate/i);
  });

  it('rejects zero, negative, fractional, nonfinite and out-of-range servings', () => {
    for (const servings of [0, -1, 1.5, NaN, Infinity, -Infinity, 1, 7, 100000]) {
      expect(scaleRecipe(fixture(), { servings }).ok, String(servings)).toBe(false);
    }
  });

  it('rejects missing, non-main, duplicate and incompatible ingredient overrides', () => {
    const validQuantity = { value: 1000, unit: 'g' } as const;
    expect(scaleRecipe(fixture(), { ingredientOverride: { ingredientId: 'missing', quantity: validQuantity } }).ok).toBe(false);
    expect(scaleRecipe(fixture(), { ingredientOverride: { ingredientId: 'fixture-veg', quantity: validQuantity } }).ok).toBe(false);
    expect(scaleRecipe(fixture(), { ingredientOverride: { ingredientId: 'fixture-pork', quantity: { value: 1, unit: 'ml' } } }).ok).toBe(false);
    expect(scaleRecipe({ ...fixture(), ingredients: [...fixture().ingredients, fixture().ingredients[0]] }, { servings: 5 }).ok).toBe(false);
  });

  it('rejects simultaneous controls, zero/nonfinite override and noninteger inferred portions', () => {
    expect(scaleRecipe(fixture(), { servings: 5, ingredientOverride: { ingredientId: 'fixture-pork', quantity: { value: 1000, unit: 'g' } } }).ok).toBe(false);
    for (const value of [0, -5, NaN, Infinity, -Infinity, 900]) {
      expect(scaleRecipe(fixture(), { ingredientOverride: { ingredientId: 'fixture-pork', quantity: { value, unit: 'g' } } }).ok, String(value)).toBe(false);
    }
    expect(scaleRecipe(fixture(), { ingredientOverride: { ingredientId: 'fixture-pork', quantity: { value: Number.MAX_VALUE, unit: 'g' } } }).ok).toBe(false);
  });

  it('rejects invalid recipe, missing controls and excessively large scale factor', () => {
    expect(scaleRecipe({ ...fixture(), baseServings: 0 }, { servings: 5 }).ok).toBe(false);
    expect(scaleRecipe(fixture(), {}).ok).toBe(false);
    const large = { ...fixture(), baseServings: 1, minServings: 1, maxServings: 1000 };
    expect(scaleRecipe(large, { servings: 1000 }).ok).toBe(false);
  });

  it('keeps review quantities unresolved even at the unchanged baseline factor', () => {
    const scaled = succeeded({ servings: 4 });
    expect(scaled.ingredients.at(-1)?.quantity).toBeNull();
    expect(scaled.ingredients.at(-1)?.requiresReview).toBe(true);
  });
});
