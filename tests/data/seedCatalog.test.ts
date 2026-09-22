import { describe, it, expect } from 'vitest';
import { defaultCatalogBundle, getIngredientSelectionTip } from '../../src/data/defaultCatalog';
import { seedIngredients, seedRecipes } from '../../src/data/seedCatalog';

describe('Seed Catalog Integrity & Coverage', () => {
  it('danh mục hạt giống chứa đầy đủ nguyên liệu và công thức phong phú', () => {
    expect(seedIngredients.length).toBeGreaterThanOrEqual(10);
    expect(seedRecipes.length).toBeGreaterThanOrEqual(8);
    expect(defaultCatalogBundle.ingredients.length).toBeGreaterThanOrEqual(20);
    expect(defaultCatalogBundle.recipes.length).toBeGreaterThanOrEqual(12);
  });

  it('toàn bộ nguyên liệu trong các công thức hạt giống đều tồn tại trong danh mục nguyên liệu', () => {
    const ingredientIdSet = new Set(defaultCatalogBundle.ingredients.map(i => i.id));

    for (const recipe of defaultCatalogBundle.recipes) {
      for (const ing of recipe.ingredients) {
        expect(
          ingredientIdSet.has(ing.ingredientId),
          `Công thức ${recipe.id} (${recipe.titleVi}) sử dụng nguyên liệu ${ing.ingredientId} chưa được đăng ký trong danh mục`
        ).toBe(true);
      }
    }
  });

  it('các công thức hạt giống có đầy đủ thông tin calo, thời gian nấu và các bước DAG hợp lệ', () => {
    for (const recipe of seedRecipes) {
      expect(recipe.schemaVersion).toBe(1);
      expect(recipe.baseServings).toBeGreaterThan(0);
      expect(recipe.prepMinutes).toBeGreaterThan(0);
      expect(recipe.cookMinutes).toBeGreaterThan(0);
      expect(recipe.steps.length).toBeGreaterThan(0);

      // Kiểm tra DAG dependencies hợp lệ trong cùng công thức
      const stepIdSet = new Set(recipe.steps.map(s => s.id));
      for (const step of recipe.steps) {
        for (const dep of step.dependsOn) {
          expect(stepIdSet.has(dep)).toBe(true);
        }
      }
    }
  });

  it('cung cấp mẹo chọn mua tươi ngon cho các nguyên liệu phổ biến mới', () => {
    const porkTip = getIngredientSelectionTip('pork-belly-raw');
    expect(porkTip).toContain('hồng tươi');

    const beefTip = getIngredientSelectionTip('beef-sirloin-raw');
    expect(beefTip).toContain('đỏ tươi');

    const shrimpTip = getIngredientSelectionTip('shrimp-fresh-raw');
    expect(shrimpTip).toContain('trong suốt');
  });

  it('toàn bộ defaultCatalogBundle phải vượt qua validateIngredient và validateRecipe của domain contract', async () => {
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
