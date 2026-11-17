import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { defaultCatalogBundle, getIngredientSelectionTip } from '../../src/data/defaultCatalog';
import { seedIngredients, seedRecipes } from '../../src/data/seedCatalog';
import { validateIngredient, validateRecipe } from '../../src/domain/contract';
import { getEligibleRecipes } from '../../src/domain/recipeEligibility';
import type { Source } from '../../src/domain/types';

describe('Seed Catalog Integrity, Provenance & Isolation (WIKI-SAFETY-R1)', () => {
  const sourcesPath = path.resolve(__dirname, '../../content/sources.json');
  const canonicalSources: Source[] = JSON.parse(fs.readFileSync(sourcesPath, 'utf8'));
  const validSourceIds = new Set(canonicalSources.map((s) => s.id));

  it('giữ seed data ngoài public default catalog và bảo toàn ranh giới approvedCount=0', () => {
    expect(seedIngredients.length).toBeGreaterThanOrEqual(25);
    expect(seedRecipes.length).toBeGreaterThanOrEqual(20);
    expect(defaultCatalogBundle.ingredients).toHaveLength(10);
    expect(defaultCatalogBundle.recipes).toEqual([]);
    expect(defaultCatalogBundle.sources).toEqual([]);
    expect(getEligibleRecipes(seedRecipes, 'public')).toEqual([]);
  });

  it('toàn bộ seedIngredients và seedRecipes vượt qua bộ kiểm tra schema v1 và không có reviewer giả', () => {
    for (const ing of seedIngredients) {
      const res = validateIngredient(ing);
      expect(
        res.ok,
        `Seed ingredient ${ing.id} failed validation: ${res.ok ? '' : res.errors.join(', ')}`,
      ).toBe(true);
      for (const sid of ing.sourceIds) {
        expect(
          validSourceIds.has(sid),
          `Seed ingredient ${ing.id} references unknown sourceId '${sid}'`,
        ).toBe(true);
      }
    }

    for (const recipe of seedRecipes) {
      const res = validateRecipe(recipe);
      expect(
        res.ok,
        `Seed recipe ${recipe.id} failed validation: ${res.ok ? '' : res.errors.join(', ')}`,
      ).toBe(true);

      expect(recipe.status).toBe('draft');
      expect(recipe.reviewedBy).toBeNull();
      expect(recipe.reviewedAt).toBeNull();
      expect(recipe.safetyReview).toBeNull();
      expect(recipe.nutrition.status).toBe('unknown');

      for (const sid of recipe.sourceIds) {
        expect(
          validSourceIds.has(sid),
          `Seed recipe ${recipe.id} references unknown sourceId '${sid}'`,
        ).toBe(true);
      }
    }
  });

  it('toàn bộ nguyên liệu và thiết bị trong các bước nấu đều khớp với khai báo công thức', () => {
    const ingredientIdSet = new Set([
      ...defaultCatalogBundle.ingredients.map((i) => i.id),
      ...seedIngredients.map((i) => i.id),
    ]);

    for (const recipe of seedRecipes) {
      for (const ing of recipe.ingredients) {
        expect(
          ingredientIdSet.has(ing.ingredientId),
          `Công thức QA ${recipe.id} dùng nguyên liệu ${ing.ingredientId} chưa có trong catalog`,
        ).toBe(true);
      }

      const eqSet = new Set(recipe.requiredEquipment);
      const stepIdSet = new Set(recipe.steps.map((s) => s.id));
      for (const step of recipe.steps) {
        for (const dep of step.dependsOn) {
          expect(stepIdSet.has(dep)).toBe(true);
        }
        for (const eq of step.equipment) {
          expect(
            eqSet.has(eq),
            `Công thức ${recipe.id} bước ${step.id} dùng thiết bị '${eq}' chưa khai báo trong requiredEquipment`,
          ).toBe(true);
        }
      }
    }
  });

  it('public baseline không xuất bản mẹo chọn mua chưa được kiểm duyệt', () => {
    expect(getIngredientSelectionTip('pork-belly-raw')).toMatch(
      /chưa có hướng dẫn chọn mua đã được kiểm duyệt/i,
    );
    expect(getIngredientSelectionTip('beef-sirloin-raw')).toMatch(
      /chưa có hướng dẫn chọn mua đã được kiểm duyệt/i,
    );
  });

  it('toàn bộ public defaultCatalogBundle vượt qua domain contract', () => {
    for (const ing of defaultCatalogBundle.ingredients) {
      const res = validateIngredient(ing);
      expect(
        res.ok,
        `Ingredient ${ing.id} validation failed: ${res.ok ? '' : res.errors.join(', ')}`,
      ).toBe(true);
    }

    for (const recipe of defaultCatalogBundle.recipes) {
      const res = validateRecipe(recipe);
      expect(
        res.ok,
        `Recipe ${recipe.id} validation failed: ${res.ok ? '' : res.errors.join(', ')}`,
      ).toBe(true);
    }
  });
});
