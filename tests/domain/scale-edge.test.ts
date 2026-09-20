import { describe, expect, it } from 'vitest';
import { scaleRecipe, type ScaleTarget } from '../../src/domain/scale';
import type { Recipe } from '../../src/domain/types';
import { recipe as original } from '../fixtures/contract';

function fixture(): Recipe {
  return {
    ...structuredClone(original), status: 'fixture', baseServings: 4, minServings: 1, maxServings: 40,
    ingredients: [
      { ingredientId: 'fixture-pork', quantity: { value: 800, unit: 'g' }, role: 'main', required: true, scaling: 'linear' },
      { ingredientId: 'fixture-seasoning', quantity: { value: 4, unit: 'g' }, role: 'seasoning', required: true, scaling: 'review' },
    ],
    nutrition: { status: 'unknown' },
  } as Recipe;
}

const override = (value: number, unit: 'g' | 'kg' = 'g'): ScaleTarget => ({
  ingredientOverride: { ingredientId: 'fixture-pork', quantity: { value, unit } },
});

describe('T05 maintainer edge regressions', () => {
  it('canonicalizes an override within integer-serving float tolerance instead of returning inconsistent servings and factor', () => {
    const result = scaleRecipe(fixture(), override(800 + 1e-7));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.servings).toBe(4);
    expect(result.value.factor).toBe(1);
    expect(result.value.ingredients[0].quantity).toEqual({ value: 800, unit: 'g' });
    expect(result.value.ingredients[1]).toMatchObject({ quantity: null, requiresReview: true });
    expect(scaleRecipe(fixture(), override(800 + 0.001)).ok).toBe(false);
  });

  it('accepts the exact 0.1 and 10 policy endpoints when recipe serving limits permit them', () => {
    const wide = { ...fixture(), baseServings: 10, minServings: 1, maxServings: 100 };
    const low = scaleRecipe(wide, { servings: 1 });
    const high = scaleRecipe(wide, { servings: 100 });
    expect(low).toMatchObject({ ok: true, value: { servings: 1, factor: 0.1 } });
    expect(high).toMatchObject({ ok: true, value: { servings: 100, factor: 10 } });
  });

  it('rejects missing and malformed runtime targets and invalid main quantities instead of throwing', () => {
    const bad = [undefined, null, [], { servings: '5' }, { servings: NaN },
      { ingredientOverride: { ingredientId: 'fixture-pork' } },
      { ingredientOverride: { ingredientId: 'fixture-pork', quantity: { value: 2, unit: 'pack' } } },
      { ingredientOverride: { ingredientId: 'fixture-pork', quantity: { value: 1, unit: 'made-up' } } }];
    for (const target of bad) {
      expect(scaleRecipe(fixture(), target as ScaleTarget).ok, String(target)).toBe(false);
    }
    const invalid = fixture();
    invalid.ingredients[0].quantity.value = 0;
    expect(scaleRecipe(invalid, override(1)).ok).toBe(false);
  });

  it('rejects repeated ingredient IDs even when the duplicated line has a different role', () => {
    const repeated = fixture();
    repeated.ingredients.push({ ingredientId: 'fixture-pork', quantity: { value: 1, unit: 'kg' },
      role: 'secondary', required: true, scaling: 'linear' });
    expect(scaleRecipe(repeated, override(1, 'kg')).ok).toBe(false);
  });

  it('does not mutate nested quantities or share output quantities with the source recipe', () => {
    const source = fixture();
    const before = structuredClone(source);
    Object.freeze(source.ingredients[0].quantity);
    Object.freeze(source.ingredients[0]);
    Object.freeze(source.ingredients[1].quantity);
    Object.freeze(source.ingredients[1]);
    Object.freeze(source.ingredients);
    Object.freeze(source);
    const result = scaleRecipe(source, { servings: 5 });
    expect(result.ok).toBe(true);
    expect(source).toEqual(before);
    if (!result.ok) return;
    const main = result.value.ingredients[0].quantity;
    expect(main).toEqual({ value: 1000, unit: 'g' });
    expect(main).not.toBe(source.ingredients[0].quantity);
    expect(result.value.ingredients[1]).toMatchObject({ quantity: null, requiresReview: true });
    expect(result.value.prepMinutes).toBe(source.prepMinutes);
    expect(result.value.cookMinutes).toBe(source.cookMinutes);
    expect(result.value.warnings.join(' ')).toMatch(/time|duration|estimate/i);
  });
});
