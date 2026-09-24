import { describe, it, expect } from 'vitest';
import { defaultCatalogBundle, getIngredientSelectionTip } from '../../src/data/defaultCatalog';
import { seedIngredients, seedRecipes } from '../../src/data/seedCatalog';

describe('Seed Catalog Integrity & Isolation', () => {
  it('giữ seed data ngoài public default catalog', () => {
    expect(seedIngredients.length).toBeGreaterThanOrEqual(10);
    expect(seedRecipes.length).toBeGreaterThanOrEqual(8);
    expect(defaultCatalogBundle.ingredients).toHaveLength(10);
    expect(defaultCatalogBundle.recipes).toEqual([]);
    expect(defaultCatalogBundle.sources).toEqual([]);
  });

  it('toàn bộ nguyên liệu trong seed recipes tồn tại trong tập QA seed + canonical ingredients', () => {
    const ingredientIdSet = new Set([
      ...defaultCatalogBundle.ingredients.map(i => i.id),
      ...seedIngredients.map(i => i.id),
    ]);

    for (const recipe of seedRecipes) {
      for (const ing of recipe.ingredients) {
        expect(
          ingredientIdSet.has(ing.ingredientId),
          `Công thức QA ${recipe.id} dùng nguyên liệu ${ing.ingredientId} chưa có trong synthetic catalog`
        ).toBe(true);
      }
    }
  });

  it('seed recipes giữ cấu trúc DAG nội bộ hợp lệ nhưng không được coi là public recipes', () => {
    for (const recipe of seedRecipes) {
      expect(recipe.schemaVersion).toBe(1);
      expect(recipe.status).not.toBe('published');
      expect(recipe.status).not.toBe('verified');
      expect(recipe.baseServings).toBeGreaterThan(0);
      expect(recipe.steps.length).toBeGreaterThan(0);

      const stepIdSet = new Set(recipe.steps.map(s => s.id));
      for (const step of recipe.steps) {
        for (const dep of step.dependsOn) {
          expect(stepIdSet.has(dep)).toBe(true);
        }
      }
    }
  });

  it('public baseline không xuất bản mẹo chọn mua chưa được kiểm duyệt', () => {
    expect(getIngredientSelectionTip('pork-belly-raw')).toMatch(/chưa có hướng dẫn chọn mua đã được kiểm duyệt/i);
    expect(getIngredientSelectionTip('beef-sirloin-raw')).toMatch(/chưa có hướng dẫn chọn mua đã được kiểm duyệt/i);
  });

  it('toàn bộ public defaultCatalogBundle vượt qua domain contract', async () => {
    const { validateIngredient, validateRecipe } = await import('../../src/domain/contract');

    for (const ing of defaultCatalogBundle.ingredients) {
      const res = validateIngredient(ing);
      expect(res.ok, `Ingredient ${ing.id} validation failed: ${res.ok ? '' : res.errors.join(', ')}`).toBe(true);
    }

    for (const recipe of defaultCatalogBundle.recipes) {
      const res = validateRecipe(recipe);
      expect(res.ok, `Recipe ${recipe.id} validation failed: ${res.ok ? '' : res.errors.join(', ')}`).toBe(true);
    }
  });
});
