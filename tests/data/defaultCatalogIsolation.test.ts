import { describe, expect, it } from 'vitest';
import {
  allIngredients,
  allRecipes,
  defaultCatalogBundle,
  defaultSources,
  fixtureRecipes,
  getIngredientSelectionTip,
  ingredientSelectionTips,
} from '../../src/data/defaultCatalog';

describe('production default catalog isolation', () => {
  it('keeps the public recipe and source catalog empty until publication approval exists', () => {
    expect(defaultCatalogBundle.recipes).toEqual([]);
    expect(defaultCatalogBundle.sources).toEqual([]);
    expect(allRecipes).toEqual([]);
    expect(defaultSources).toEqual([]);
    expect(fixtureRecipes).toEqual([]);
  });

  it('contains only the ten canonical public-baseline ingredients', () => {
    expect(allIngredients).toHaveLength(10);
    expect(defaultCatalogBundle.ingredients).toHaveLength(10);
  });

  it('does not publish unreviewed selection-tip claims', () => {
    expect(ingredientSelectionTips).toEqual({});
    expect(getIngredientSelectionTip('unknown')).toMatch(/chưa có hướng dẫn chọn mua đã được kiểm duyệt/i);
  });
});
