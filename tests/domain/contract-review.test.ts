import { describe, expect, it } from 'vitest';
import { strictAllergySafe, validateBundle, validateIngredient, validateRecipe, validateAllocationResult } from '../../src/domain/contract';
import { allocation, ingredient, lot, recipe, selections, source } from '../fixtures/contract';

const bundle = () => ({ ingredients: [structuredClone(ingredient)], recipes: [structuredClone(recipe)],
  sources: [structuredClone(source)], selections: structuredClone(selections), lots: [structuredClone(lot)] });

const metadata = () => ({ ...structuredClone(recipe), status: 'verified',
  sourceIds: ['fixture-source'], reviewedBy: 'editor', reviewedAt: '2026-09-20',
  safetyReview: { reviewedBy: 'safety-editor', reviewedAt: '2026-09-20' } });

const allergyEvidence = { sourceIds: ['fixture-source'], reviewedBy: 'allergen-editor', reviewedAt: '2026-09-20' };

describe('T02 maintainer review regressions', () => {
  it('round-trips genuinely unknown edible yield without inventing a factor', () => {
    const unknown = { ...structuredClone(ingredient), edibleYield: { kind: 'unknown' } };
    expect(validateIngredient(JSON.parse(JSON.stringify(unknown))).ok).toBe(true);
    expect(validateBundle({ ...bundle(), ingredients: [unknown] }).ok).toBe(true);
    expect(validateIngredient({ ...ingredient, edibleYield: { value: 1, verified: false } }).ok).toBe(false);
  });

  it('rejects a known edible yield without a traceable source or outside the valid range', () => {
    expect(validateIngredient({ ...ingredient, edibleYield: { kind: 'known', value: 0.8, verified: true, sourceIds: [] } }).ok).toBe(false);
    expect(validateIngredient({ ...ingredient, edibleYield: { kind: 'known', value: 1.2, verified: true, sourceIds: ['fixture-source'] } }).ok).toBe(false);
    expect(validateBundle({ ...bundle(), ingredients: [{ ...ingredient, edibleYield: {
      kind: 'known', value: 0.8, verified: true, sourceIds: ['missing-source'],
    } }] }).ok).toBe(false);
  });

  it('rejects verified or published recipes whose steps have only titles', () => {
    expect(validateRecipe(metadata()).ok).toBe(false);
    expect(validateRecipe({ ...metadata(), status: 'published' }).ok).toBe(false);
    const withInstructions = { ...metadata(), steps: recipe.steps.map(step => ({ ...step,
      instructionVi: `Bước giả lập ${step.id}: làm theo quy trình nội bộ có kiểm tra trước khi tiếp tục.`,
    })) };
    expect(validateRecipe(withInstructions).ok).toBe(true);
    expect(validateRecipe({ ...withInstructions, steps: [{ ...withInstructions.steps[0], instructionVi: 'Nấu' }, withInstructions.steps[1]] }).ok).toBe(false);
  });

  it('rejects inflated per-dish or global purchase quantities without packaging evidence', () => {
    const dishInflated = structuredClone(allocation);
    dishInflated.perDish[1].lines[0].purchaseQuantity = { value: 999, unit: 'g' };
    expect(validateAllocationResult(dishInflated).ok).toBe(false);
    const globalInflated = structuredClone(allocation);
    globalInflated.shopping.lines[0].purchaseQuantity = { value: 999, unit: 'g' };
    expect(validateAllocationResult(globalInflated).ok).toBe(false);
    expect(validateAllocationResult(allocation).ok).toBe(true);
  });

  it('fails strict allergy filtering when a known-free claim has no reviewed source evidence', () => {
    const unsourced = { ...ingredient, allergenStatus: 'known', allergenTags: [] };
    expect(validateIngredient(unsourced).ok).toBe(false);
    expect(strictAllergySafe(recipe, [unsourced], ['egg'])).toBe(false);
    const reviewed = { ...ingredient, allergenStatus: 'known', allergenTags: [], allergenEvidence: allergyEvidence };
    expect(validateIngredient(reviewed).ok).toBe(true);
    expect(strictAllergySafe(recipe, [reviewed], ['egg'])).toBe(false); // provenance alone is not per-allergen SKU clearance
    expect(validateBundle({ ...bundle(), ingredients: [{ ...reviewed, allergenEvidence: { ...allergyEvidence, sourceIds: ['missing-source'] } }] }).ok).toBe(false);
  });
});
