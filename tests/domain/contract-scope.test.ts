import { describe, expect, it } from 'vitest';
import { strictAllergySafe, validateBundle, validateIngredient } from '../../src/domain/contract';
import { ingredient, lot, recipe, selections, source } from '../fixtures/contract';

// Entirely synthetic metadata. A passing structural check is NOT real allergy or food-safety clearance.
const base = () => structuredClone(ingredient);
const bundle = (candidate: unknown) => ({ ingredients: [candidate], recipes: [recipe], sources: [source], selections, lots: [lot] });
const knownYield = () => ({
  kind: 'known', value: 0.8, verified: true, sourceIds: ['fixture-source'],
  basis: { fromForm: 'synthetic', toForm: 'synthetic-edible',
    fromWeightStage: 'as-purchased', toWeightStage: 'edible', method: 'weighed-after-trimming' },
});
const evidence = { sourceIds: ['fixture-source'], reviewedBy: 'synthetic-reviewer', reviewedAt: '2026-09-20' };
const assessed = () => ({ ...evidence, assessedAllergenTags: ['milk'],
  scope: { ingredientId: 'fixture-pork', form: 'synthetic', skuId: 'fixture-sku-a' } });
const reviewed = () => ({ ...base(), skuId: 'fixture-sku-a', allergenStatus: 'known',
  allergenTags: [], allergenEvidence: evidence, allergenClearance: assessed() });

describe('T02 scoped provenance review regressions', () => {
  it('accepts a sourced, named purchased-to-edible weight basis without inventing a yield', () => {
    const candidate = { ...base(), edibleYield: knownYield() };
    expect(validateIngredient(candidate).ok).toBe(true);
    expect(validateBundle(bundle(candidate)).ok).toBe(true);
    expect(validateIngredient({ ...candidate, edibleYield: { kind: 'unknown' } }).ok).toBe(true);
  });

  it('rejects missing, mismatched or incomplete yield bases and unresolvable basis sources', () => {
    const factor = knownYield();
    expect(validateIngredient({ ...base(), edibleYield: { kind: 'known', value: 0.8,
      verified: true, sourceIds: ['fixture-source'] } }).ok).toBe(false);
    expect(validateIngredient({ ...base(), edibleYield: { ...factor,
      basis: { ...factor.basis, fromForm: 'different-cut' } } }).ok).toBe(false);
    expect(validateIngredient({ ...base(), edibleYield: { ...factor,
      basis: { ...factor.basis, method: ' ' } } }).ok).toBe(false);
    expect(validateBundle(bundle({ ...base(), edibleYield: { ...factor,
      sourceIds: ['unresolved-source'] } })).ok).toBe(false);
  });

  it('does not clear an excluded allergen merely from known metadata or empty hazard tags', () => {
    const generic = { ...base(), allergenStatus: 'known', allergenTags: [], allergenEvidence: evidence };
    expect(validateIngredient(generic).ok).toBe(true);
    expect(strictAllergySafe(recipe, [generic], ['egg'])).toBe(false);
    expect(strictAllergySafe(recipe, [generic], ['egg'], { 'fixture-pork': 'fixture-sku-a' })).toBe(false);
  });

  it('requires explicit review of EACH excluded allergen for the exact selected SKU and ingredient form', () => {
    const candidate = reviewed();
    expect(validateIngredient(candidate).ok).toBe(true);
    expect(strictAllergySafe(recipe, [candidate], ['milk'], { 'fixture-pork': 'fixture-sku-a' })).toBe(true);
    expect(strictAllergySafe(recipe, [candidate], ['egg'], { 'fixture-pork': 'fixture-sku-a' })).toBe(false);
    expect(strictAllergySafe(recipe, [candidate], ['milk', 'egg'], { 'fixture-pork': 'fixture-sku-a' })).toBe(false);
    expect(strictAllergySafe(recipe, [candidate], ['milk'])).toBe(false);
    expect(strictAllergySafe(recipe, [candidate], ['milk'], { 'fixture-pork': 'fixture-sku-b' })).toBe(false);
    expect(strictAllergySafe(recipe, [{ ...candidate, form: 'another-form' }], ['milk'],
      { 'fixture-pork': 'fixture-sku-a' })).toBe(false);
    expect(strictAllergySafe(recipe, [{ ...candidate, allergenTags: ['milk'] }], ['milk'],
      { 'fixture-pork': 'fixture-sku-a' })).toBe(false);
  });

  it('rejects fabricated clearance coverage, mismatched scope and nonexistent evidence sources', () => {
    const candidate = reviewed();
    expect(validateIngredient({ ...candidate, allergenClearance: {
      ...assessed(), assessedAllergenTags: [],
    } }).ok).toBe(false);
    expect(validateIngredient({ ...candidate, allergenClearance: {
      ...assessed(), scope: { ...assessed().scope, skuId: 'fixture-sku-b' },
    } }).ok).toBe(false);
    expect(validateBundle(bundle({ ...candidate, allergenClearance: {
      ...assessed(), sourceIds: ['unresolved-source'],
    } })).ok).toBe(false);
  });
});
