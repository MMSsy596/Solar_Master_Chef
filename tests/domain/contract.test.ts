import { describe, expect, it } from 'vitest';
import {
  assertSchemaVersion, strictAllergySafe, unitsCompatible, validateAllocationResult,
  validateBundle, validateIngredient, validateInventoryLot, validateMenuSelections,
  validateRecipe, validateShoppingList, validateSource,
} from '../../src/domain/contract';
import { allocation, ingredient, lot, recipe, selections, source } from '../fixtures/contract';

const good = () => ({ ingredients: [structuredClone(ingredient)], recipes: [structuredClone(recipe)],
  sources: [structuredClone(source)], selections: structuredClone(selections), lots: [structuredClone(lot)] });

describe('T02 JSON Schema and semantic contract', () => {
  it('accepts independent valid synthetic entities and JSON serialization', () => {
    expect(validateSource(source).ok).toBe(true);
    expect(validateIngredient(ingredient).ok).toBe(true);
    expect(validateRecipe(recipe).ok).toBe(true);
    expect(validateInventoryLot(lot).ok).toBe(true);
    expect(validateMenuSelections(selections).ok).toBe(true);
    expect(validateShoppingList(allocation.shopping).ok).toBe(true);
    expect(validateBundle(JSON.parse(JSON.stringify(good()))).ok).toBe(true);
    expect(validateAllocationResult(JSON.parse(JSON.stringify(allocation))).ok).toBe(true);
  });

  it('rejects missing, invalid or unsupported IDs and schema versions', () => {
    expect(validateIngredient({ ...ingredient, id: '' }).ok).toBe(false);
    expect(validateIngredient({ ...ingredient, id: 'Bad ID' }).ok).toBe(false);
    expect(validateIngredient({ ...ingredient, schemaVersion: 2 }).ok).toBe(false);
    expect(validateIngredient({ ...ingredient, schemaVersion: undefined }).ok).toBe(false);
    expect(() => assertSchemaVersion({ schemaVersion: 2 })).toThrow(/version/i);
  });

  it('rejects duplicate aliases and canonical-name collisions across IDs', () => {
    const other = { ...ingredient, id: 'other-item', nameVi: 'Tên khác', aliases: ['  NGUYÊN LIỆU KIỂM THỬ  '], purchaseGroupId: 'other-item' };
    expect(validateBundle({ ...good(), ingredients: [ingredient, other] }).errors.join(' ')).toMatch(/alias|name/i);
    expect(validateIngredient({ ...ingredient, aliases: ['a', ' A '] }).ok).toBe(false);
  });

  it('rejects wrong units, mismatched dimensions and non-finite or negative values', () => {
    expect(validateIngredient({ ...ingredient, defaultUnit: 'spoon' }).ok).toBe(false);
    expect(validateIngredient({ ...ingredient, allowedUnits: ['g', 'ml'] }).ok).toBe(false);
    expect(validateInventoryLot({ ...lot, stock: { kind: 'known', quantity: { value: -1, unit: 'g' } } }).ok).toBe(false);
    expect(validateInventoryLot({ ...lot, stock: { kind: 'known', quantity: { value: NaN, unit: 'g' } } }).ok).toBe(false);
    expect(validateRecipe({ ...recipe, ingredients: [{ ...recipe.ingredients[0], quantity: { value: Infinity, unit: 'g' } }] }).ok).toBe(false);
    expect(unitsCompatible('g', 'kg')).toBe(true);
    expect(unitsCompatible('l', 'ml')).toBe(true);
    expect(unitsCompatible('piece', 'piece')).toBe(true);
    expect(unitsCompatible('pack', 'pack')).toBe(true);
    expect(unitsCompatible('g', 'ml')).toBe(false);
    expect(unitsCompatible('piece', 'g')).toBe(false);
    expect(unitsCompatible('pack', 'g')).toBe(false);
  });

  it('rejects zero/negative/extreme servings and an unreviewed seasoning scaling rule', () => {
    expect(validateRecipe({ ...recipe, baseServings: 0 }).ok).toBe(false);
    expect(validateRecipe({ ...recipe, baseServings: 1000000000000 }).ok).toBe(false);
    const seasoning = { ingredientId: 'fixture-salt', quantity: { value: 4, unit: 'g' }, role: 'seasoning', required: true, scaling: 'linear' };
    expect(validateRecipe({ ...recipe, ingredients: [...recipe.ingredients, seasoning] }).errors.join(' ')).toMatch(/seasoning/i);
  });

  it('rejects unknown step dependency and cycle, including self-dependency', () => {
    const cyclic = structuredClone(recipe);
    cyclic.steps[0].dependsOn = ['cook'];
    expect(validateRecipe(cyclic).errors.join(' ')).toMatch(/cycle/i);
    const unknown = structuredClone(recipe);
    unknown.steps[0].dependsOn = ['missing-step'];
    expect(validateRecipe(unknown).errors.join(' ')).toMatch(/depend/i);
  });

  it('rejects verified recipes missing provenance, reviewer or safety review', () => {
    const unreviewed = { ...recipe, status: 'verified' };
    expect(validateRecipe(unreviewed).errors.join(' ')).toMatch(/source|review|safety/i);
    const withMetadata = { ...unreviewed, sourceIds: ['missing-source'], reviewedBy: 'reviewer-x',
      reviewedAt: '2026-09-20', safetyReview: { reviewedBy: 'safety-reviewer', reviewedAt: '2026-09-20' } };
    const withDetailedSteps = { ...withMetadata, steps: recipe.steps.map(step => ({
      ...step, instructionVi: `Bước giả lập ${step.id}: hướng dẫn thao tác chi tiết chỉ để kiểm thử nguồn tham chiếu.`,
    })) };
    expect(validateBundle({ ...good(), recipes: [withDetailedSteps] }).errors.join(' ')).toMatch(/source/i);
    expect(validateRecipe({ ...withMetadata, sourceIds: ['fixture-source'] }).ok).toBe(false);
    expect(validateRecipe({ ...withMetadata, sourceIds: ['fixture-source'], steps: recipe.steps.map(step => ({
      ...step, instructionVi: `Bước giả lập ${step.id}: hướng dẫn thao tác chi tiết chỉ phục vụ kiểm thử, không phải món ăn thực.`,
    })) }).ok).toBe(true);
  });

  it('rejects unresolved references, duplicate selection IDs, and out-of-range servings', () => {
    expect(validateBundle({ ...good(), recipes: [{ ...recipe, ingredients: [{ ...recipe.ingredients[0], ingredientId: 'not-in-catalog' }] }] }).ok).toBe(false);
    expect(validateMenuSelections([selections[0], { ...selections[1], selectionId: 'selection-a' }]).errors.join(' ')).toMatch(/selectionId/i);
    expect(validateBundle({ ...good(), selections: [{ ...selections[0], servings: 7 }] }).ok).toBe(false);
  });

  it('keeps unknown stock distinct from known zero and screens allergy conservatively', () => {
    expect(validateInventoryLot({ ...lot, stock: { kind: 'unknown' } }).ok).toBe(true);
    expect(validateInventoryLot({ ...lot, stock: { kind: 'known', quantity: { value: 0, unit: 'g' } } }).ok).toBe(true);
    expect(strictAllergySafe(recipe, [ingredient], ['egg'])).toBe(false);
    expect(strictAllergySafe(recipe, [{ ...ingredient, allergenStatus: 'known', allergenTags: ['egg'] }], ['egg'])).toBe(false);
    expect(strictAllergySafe(recipe, [{ ...ingredient, allergenStatus: 'known', allergenTags: [] }], ['egg'])).toBe(false);
    expect(strictAllergySafe(recipe, [{ ...ingredient, allergenStatus: 'known', allergenTags: [],
      allergenEvidence: { sourceIds: ['fixture-source'], reviewedBy: 'fixture-reviewer', reviewedAt: '2026-09-20' },
    }], ['egg'])).toBe(false); // must also confirm assessed tag, form and selected SKU
    expect(strictAllergySafe(recipe, [], ['egg'])).toBe(false);
  });

  it('validates one allocation snapshot, lot conservation and shopping reconciliation', () => {
    expect(validateAllocationResult(allocation).ok).toBe(true);
    const over = structuredClone(allocation);
    over.perDish[1].lines[0].assignments[0].quantity.value = 300;
    expect(validateAllocationResult(over).ok).toBe(false);
    const badSummary = structuredClone(allocation);
    badSummary.shopping.lines[0].assignedFromStock.value = 999;
    expect(validateAllocationResult(badSummary).ok).toBe(false);
    const badConsumers = structuredClone(allocation);
    badConsumers.shopping.lines[0].consumers = ['selection-a'];
    expect(validateAllocationResult(badConsumers).ok).toBe(false);
    const badSnapshot = structuredClone(allocation);
    badSnapshot.shopping.snapshotId = 'different';
    expect(validateAllocationResult(badSnapshot).errors.join(' ')).toMatch(/snapshot/i);
  });

  it('does not assert final purchase quantity for unknown stock, or accept fake remaining stock', () => {
    const unknown = structuredClone(allocation);
    unknown.inventorySnapshot = [{ ...lot, stock: { kind: 'unknown' } }] as typeof unknown.inventorySnapshot;
    expect(validateAllocationResult(unknown).ok).toBe(false);
    const remaining = structuredClone(allocation);
    remaining.remaining[0].stock.quantity.value = 999;
    expect(validateAllocationResult(remaining).ok).toBe(false);
  });

  it('rejects prototype pollution keys and extraneous entity fields', () => {
    expect(validateIngredient(JSON.parse('{"schemaVersion":1,"__proto__":{"polluted":true}}')).ok).toBe(false);
    expect(validateSource({ ...source, inventedLicense: true }).ok).toBe(false);
  });
});
