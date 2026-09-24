import { describe, it, expect } from 'vitest';
import { defaultCatalogBundle } from '../../src/data/defaultCatalog';
import { fixtureAnnotations, validateAnnotationIntegrity } from '../../src/data/fixtureAnnotations';

describe('Data: fixtureAnnotations & validateAnnotationIntegrity', () => {
  it('toàn bộ fixtureAnnotations khớp 100% với các công thức và bước trong defaultCatalogBundle', () => {
    const res = validateAnnotationIntegrity(defaultCatalogBundle, fixtureAnnotations);
    expect(res.ok).toBe(true);
    expect(res.errors).toHaveLength(0);
  });

  it('báo lỗi khi annotations chứa recipeId không tồn tại trong danh mục catalog', () => {
    const badAnnotations = {
      ...fixtureAnnotations,
      'phantom-recipe': {
        'step-1': { stage: 'prep' as const, handlingType: 'raw' as const },
      },
    };
    const res = validateAnnotationIntegrity(defaultCatalogBundle, badAnnotations);
    expect(res.ok).toBe(false);
    expect(res.errors).toContainEqual(expect.stringContaining('phantom-recipe'));
  });

  it('báo lỗi khi annotations chứa stepId không tồn tại trong danh sách bước của công thức', () => {
    const badAnnotations = {
      'fixture-egg-tomato': {
        'phantom-step': { stage: 'prep' as const, handlingType: 'raw' as const },
      },
    };
    const res = validateAnnotationIntegrity(defaultCatalogBundle, badAnnotations);
    expect(res.ok).toBe(false);
    expect(res.errors).toContainEqual(expect.stringContaining('phantom-step'));
  });

  it('báo lỗi khi stage không hợp lệ hoặc passiveMinutes âm', () => {
    const badAnnotations = {
      'fixture-egg-tomato': {
        'prep-egg-tomato': { stage: 'invalid-stage' as unknown as 'prep', passiveMinutes: -5 },
      },
    };
    const res = validateAnnotationIntegrity(defaultCatalogBundle, badAnnotations);
    expect(res.ok).toBe(false);
    expect(res.errors.some(e => e.includes('Giai đoạn'))).toBe(true);
    expect(res.errors.some(e => e.includes('passiveMinutes'))).toBe(true);
  });
});
