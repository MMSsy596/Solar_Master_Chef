import { describe, it, expect } from 'vitest';
import { recipe } from '../fixtures/contract';
import type { Recipe } from '../../src/domain/types';
import { fixtureAnnotations, validateAnnotationIntegrity } from '../../src/data/fixtureAnnotations';

const makeFixtureRecipe = (id: string, stepIds: string[]): Recipe => ({
  ...(structuredClone(recipe) as Recipe),
  id,
  status: 'fixture',
  sourceIds: [],
  steps: stepIds.map((stepId, index) => ({
    id: stepId,
    titleVi: `Bước fixture ${index + 1}`,
    instructionVi: 'Dữ liệu kiểm thử tổng hợp.',
    dependsOn: index === 0 ? [] : [stepIds[index - 1]],
    activeMinutes: 1,
    passiveMinutes: 0,
    equipment: [],
  })),
  reviewedBy: null,
  reviewedAt: null,
  safetyReview: null,
});

const fixtureCatalog = {
  recipes: [
    makeFixtureRecipe('fixture-egg-tomato', ['prep-egg-tomato', 'cook-egg', 'cook-tomato-combine']),
    makeFixtureRecipe('fixture-rice-mung-soup', ['prep-grains', 'simmer-soup']),
    makeFixtureRecipe('fixture-mustard-ginger-soup', ['prep-mustard', 'boil-soup']),
    makeFixtureRecipe('fixture-lemongrass-ginger-tea', ['prep-tea-herbs', 'brew-tea']),
  ],
};

describe('Data: fixtureAnnotations & validateAnnotationIntegrity', () => {
  it('toàn bộ fixtureAnnotations khớp với synthetic harness, không phụ thuộc public catalog', () => {
    const res = validateAnnotationIntegrity(fixtureCatalog, fixtureAnnotations);
    expect(res.ok).toBe(true);
    expect(res.errors).toHaveLength(0);
  });

  it('báo lỗi khi annotations chứa recipeId không tồn tại trong synthetic catalog', () => {
    const badAnnotations = {
      ...fixtureAnnotations,
      'phantom-recipe': {
        'step-1': { stage: 'prep' as const, handlingType: 'raw' as const },
      },
    };
    const res = validateAnnotationIntegrity(fixtureCatalog, badAnnotations);
    expect(res.ok).toBe(false);
    expect(res.errors).toContainEqual(expect.stringContaining('phantom-recipe'));
  });

  it('báo lỗi khi annotations chứa stepId không tồn tại trong danh sách bước của công thức', () => {
    const badAnnotations = {
      'fixture-egg-tomato': {
        'phantom-step': { stage: 'prep' as const, handlingType: 'raw' as const },
      },
    };
    const res = validateAnnotationIntegrity(fixtureCatalog, badAnnotations);
    expect(res.ok).toBe(false);
    expect(res.errors).toContainEqual(expect.stringContaining('phantom-step'));
  });

  it('báo lỗi khi stage không hợp lệ hoặc passiveMinutes âm', () => {
    const badAnnotations = {
      'fixture-egg-tomato': {
        'prep-egg-tomato': { stage: 'invalid-stage' as unknown as 'prep', passiveMinutes: -5 },
      },
    };
    const res = validateAnnotationIntegrity(fixtureCatalog, badAnnotations);
    expect(res.ok).toBe(false);
    expect(res.errors.some(e => e.includes('Giai đoạn'))).toBe(true);
    expect(res.errors.some(e => e.includes('passiveMinutes'))).toBe(true);
  });
});
