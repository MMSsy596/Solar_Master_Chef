import { describe, expect, it } from 'vitest';
import { validateBundle } from '../../src/domain/contract';
import { allocation, ingredient, lot, recipe, selections, source } from '../fixtures/contract';

describe('T02 no implicit ingredient-form conversion', () => {
  it('rejects stock or allocation lots whose form differs from the catalog ingredient identity', () => {
    const original = { ingredients: [ingredient], recipes: [recipe], sources: [source],
      selections, lots: [lot], allocation };
    expect(validateBundle(original).ok).toBe(true);
    expect(validateBundle({ ...original, lots: [{ ...lot, form: 'different-cut' }] }).ok).toBe(false);
    const mismatched = structuredClone(allocation);
    mismatched.inventorySnapshot[0].form = 'different-cut';
    mismatched.remaining[0].form = 'different-cut';
    expect(validateBundle({ ...original, lots: [{ ...lot, form: 'different-cut' }],
      allocation: mismatched }).ok).toBe(false);
  });
});
