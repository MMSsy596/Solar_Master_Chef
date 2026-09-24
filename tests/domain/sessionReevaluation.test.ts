import { describe, it, expect } from 'vitest';
import { reevaluateSessionAgainstCatalog } from '../../src/domain/sessionReevaluation';
import { ingredient, lot, recipe, source } from '../fixtures/contract';
import type { Ingredient, InventoryLot, MenuSelection, Recipe, Source } from '../../src/domain/types';

const fixtureIngredient = structuredClone(ingredient) as Ingredient;
const fixtureRecipe = structuredClone(recipe) as Recipe;
const fixtureSource = structuredClone(source) as Source;

const catalog = {
  ingredients: [fixtureIngredient],
  recipes: [fixtureRecipe],
  sources: [fixtureSource],
};

const inventorySnapshot: InventoryLot[] = [structuredClone(lot) as InventoryLot];

describe('T10 - sessionReevaluation domain logic', () => {
  it('từ chối di trú trong môi trường public nếu phiên chứa món fixture', () => {
    const selections: MenuSelection[] = [
      { schemaVersion: 1, selectionId: 'sel-1', recipeId: fixtureRecipe.id, servings: 4 },
    ];

    const result = reevaluateSessionAgainstCatalog({
      catalog,
      selections,
      inventorySnapshot,
      asOfDate: '2026-09-24',
      exposure: 'public',
    });

    expect(result.ok).toBe(false);
    expect(result.canMigrate).toBe(false);
    expect(result.ineligibleSelections).toHaveLength(1);
    expect(result.ineligibleSelections[0].reason).toBe('INELIGIBLE_FOR_EXPOSURE');
  });

  it('cho phép di trú món fixture trong môi trường QA', () => {
    const selections: MenuSelection[] = [
      { schemaVersion: 1, selectionId: 'sel-1', recipeId: fixtureRecipe.id, servings: 4 },
    ];

    const result = reevaluateSessionAgainstCatalog({
      catalog,
      selections,
      inventorySnapshot,
      asOfDate: '2026-09-24',
      exposure: 'qa',
    });

    expect(result.ok).toBe(true);
    expect(result.canMigrate).toBe(true);
    expect(result.allocation).not.toBeNull();
  });

  it('báo cáo lỗi NOT_FOUND khi món đã chọn bị xóa khỏi catalog', () => {
    const selections: MenuSelection[] = [
      { schemaVersion: 1, selectionId: 'sel-1', recipeId: 'non-existent-dish', servings: 4 },
    ];

    const result = reevaluateSessionAgainstCatalog({
      catalog,
      selections,
      inventorySnapshot,
      asOfDate: '2026-09-24',
      exposure: 'public',
    });

    expect(result.ok).toBe(false);
    expect(result.ineligibleSelections[0].reason).toBe('NOT_FOUND');
  });

  it('điều chỉnh servings nằm ngoài khoảng công thức và đưa ra cảnh báo', () => {
    const selections: MenuSelection[] = [
      { schemaVersion: 1, selectionId: 'sel-1', recipeId: fixtureRecipe.id, servings: 10 },
    ];

    const result = reevaluateSessionAgainstCatalog({
      catalog,
      selections,
      inventorySnapshot,
      asOfDate: '2026-09-24',
      exposure: 'qa',
    });

    expect(result.ok).toBe(true);
    expect(result.adjustedSelections[0].servings).toBe(fixtureRecipe.maxServings);
    expect(result.warnings.some(w => w.includes('Số suất'))).toBe(true);
  });

  it('fail-closed khi thiếu ngày tham chiếu thay vì dùng ngày hard-code', () => {
    const selections: MenuSelection[] = [
      { schemaVersion: 1, selectionId: 'sel-1', recipeId: fixtureRecipe.id, servings: 4 },
    ];

    const result = reevaluateSessionAgainstCatalog({
      catalog,
      selections,
      inventorySnapshot,
      asOfDate: '',
      exposure: 'qa',
    });

    expect(result.ok).toBe(false);
    expect(result.canMigrate).toBe(false);
    expect(result.allocationErrors).toContainEqual(expect.stringContaining('Thiếu ngày tham chiếu'));
  });
});
