import { describe, expect, it } from 'vitest';
import { validateAllocationResult, validateBundle } from '../../src/domain/contract';
import { allocation, ingredient, lot, recipe, selections, source } from '../fixtures/contract';

describe('T02 allocation snapshot invariants', () => {
  it('rejects volume assigned to a mass requirement even when numeric totals agree', () => {
    const inconsistent = structuredClone(allocation);
    inconsistent.inventorySnapshot[0].stock.quantity.unit = 'ml';
    inconsistent.remaining[0].stock.quantity.unit = 'ml';
    for (const dish of inconsistent.perDish) {
      for (const line of dish.lines) {
        for (const assignment of line.assignments) assignment.quantity.unit = 'ml';
      }
    }
    expect(validateAllocationResult(inconsistent).errors.join(' ')).toMatch(/incompatible|dimension/i);
  });

  it('rejects an allocation tied to different inventory quantities than the bundle', () => {
    const bundle = {
      ingredients: [structuredClone(ingredient)], recipes: [structuredClone(recipe)],
      sources: [structuredClone(source)], selections: structuredClone(selections),
      lots: [{ ...structuredClone(lot), stock: { kind: 'known', quantity: { value: 1, unit: 'g' } } }],
      allocation: structuredClone(allocation),
    };
    expect(validateBundle(bundle).errors.join(' ')).toMatch(/snapshot|inventory|lot/i);
  });
});
