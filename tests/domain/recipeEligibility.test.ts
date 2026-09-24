import { describe, it, expect } from 'vitest';
import { getEligibleRecipes } from '../../src/domain/recipeEligibility';
import { defaultCatalogBundle } from '../../src/data/defaultCatalog';
import type { Recipe } from '../../src/domain/types';

describe('Domain: recipeEligibility', () => {
  const baseRecipe = defaultCatalogBundle.recipes[0];
  const dummyRecipes: Recipe[] = [
    {
      ...baseRecipe,
      id: 'r-verified',
      titleVi: 'Món đã kiểm duyệt',
      status: 'verified',
    },
    {
      ...baseRecipe,
      id: 'r-published',
      titleVi: 'Món đã phát hành',
      status: 'published',
    },
    {
      ...baseRecipe,
      id: 'r-fixture',
      titleVi: 'Món fixture thử nghiệm',
      status: 'fixture',
    },
    {
      ...baseRecipe,
      id: 'r-draft',
      titleVi: 'Món bản nháp',
      status: 'draft',
    },
  ];

  it('ở chế độ public: chỉ cho phép công thức verified hoặc published, chặn fixture và draft', () => {
    const eligible = getEligibleRecipes(dummyRecipes, 'public');
    const ids = eligible.map(r => r.id);
    expect(ids).toContain('r-verified');
    expect(ids).toContain('r-published');
    expect(ids).not.toContain('r-fixture');
    expect(ids).not.toContain('r-draft');
  });

  it('ở chế độ qa: cho phép verified, published và fixture, tuyệt đối chặn draft', () => {
    const eligible = getEligibleRecipes(dummyRecipes, 'qa');
    const ids = eligible.map(r => r.id);
    expect(ids).toContain('r-verified');
    expect(ids).toContain('r-published');
    expect(ids).toContain('r-fixture');
    expect(ids).not.toContain('r-draft');
  });

  it('công thức draft không bao giờ được trả về trong bất kỳ chế độ nào', () => {
    expect(getEligibleRecipes(dummyRecipes, 'public').some(r => r.status === 'draft')).toBe(false);
    expect(getEligibleRecipes(dummyRecipes, 'qa').some(r => r.status === 'draft')).toBe(false);
  });
});
