/**
 * @file fixtureAnnotations.ts
 * Bảng chú thích bước nấu (Sidecar Annotations) cho các công thức fixture dùng trong lập lịch nấu ăn (T09 schedule).
 * Chỉ được đối chiếu với synthetic test/dev harness; không phụ thuộc public defaultCatalog.
 * LƯU Ý BẢO ĐẢM TRUNG THỰC:
 * - Đây hoàn toàn là dữ liệu chú thích kỹ thuật tổng hợp cho mục đích kiểm thử (synthetic test fixtures).
 * - Metadata kiểm duyệt ở đây chỉ ghi nhận quy trình test nội bộ của dev team, không xác nhận an toàn thực phẩm thực tế.
 */

import type { StepSidecarAnnotation } from '../domain/schedule';
import type { ContractBundle } from '../domain/types';

export const fixtureAnnotations: Record<string, Record<string, StepSidecarAnnotation>> = {
  // Trứng sốt cà chua (Kiểm thử)
  'fixture-egg-tomato': {
    'prep-egg-tomato': {
      stage: 'prep',
      handlingType: 'raw',
      passiveMinutes: 0,
      evidenceRef: 'src-recipe-01',
      reviewedBy: 'fixture-test-dev',
      reviewedAt: '2026-09-24',
    },
    'cook-egg': {
      stage: 'cook',
      handlingType: 'cooked',
      passiveMinutes: 0,
      evidenceRef: 'src-recipe-01',
      reviewedBy: 'fixture-test-dev',
      reviewedAt: '2026-09-24',
    },
    'cook-tomato-combine': {
      stage: 'cook',
      handlingType: 'cooked',
      passiveMinutes: 0,
      evidenceRef: 'src-recipe-01',
      reviewedBy: 'fixture-test-dev',
      reviewedAt: '2026-09-24',
    },
  },

  // Cháo đậu xanh gừng tươi (Kiểm thử)
  'fixture-rice-mung-soup': {
    'prep-grains': {
      stage: 'prep',
      handlingType: 'raw',
      passiveMinutes: 15,
      evidenceRef: 'src-recipe-02',
      reviewedBy: 'fixture-test-dev',
      reviewedAt: '2026-09-24',
    },
    'simmer-soup': {
      stage: 'cook',
      handlingType: 'cooked',
      passiveMinutes: 30,
      evidenceRef: 'src-recipe-02',
      reviewedBy: 'fixture-test-dev',
      reviewedAt: '2026-09-24',
    },
  },

  // Canh cải bẹ xanh nấu gừng (Kiểm thử)
  'fixture-mustard-ginger-soup': {
    'prep-mustard': {
      stage: 'prep',
      handlingType: 'raw',
      passiveMinutes: 0,
      evidenceRef: 'src-recipe-03',
      reviewedBy: 'fixture-test-dev',
      reviewedAt: '2026-09-24',
    },
    'boil-soup': {
      stage: 'cook',
      handlingType: 'cooked',
      passiveMinutes: 0,
      evidenceRef: 'src-recipe-03',
      reviewedBy: 'fixture-test-dev',
      reviewedAt: '2026-09-24',
    },
  },

  // Trà sả gừng ấm (Đồ uống kiểm thử)
  'fixture-lemongrass-ginger-tea': {
    'prep-tea-herbs': {
      stage: 'prep',
      handlingType: 'neutral',
      passiveMinutes: 0,
      evidenceRef: 'src-recipe-04',
      reviewedBy: 'fixture-test-dev',
      reviewedAt: '2026-09-24',
    },
    'brew-tea': {
      stage: 'cook',
      handlingType: 'neutral',
      passiveMinutes: 5,
      evidenceRef: 'src-recipe-04',
      reviewedBy: 'fixture-test-dev',
      reviewedAt: '2026-09-24',
    },
  },
};

/**
 * Hàm kiểm tra tính toàn vẹn của bảng chú thích annotations đối chiếu với danh mục catalog:
 * 1. Đảm bảo mọi recipeId trong annotations đều tồn tại trong danh mục catalog.
 * 2. Đảm bảo mọi stepId trong từng recipe đều khớp chính xác với stepId trong catalog.
 * 3. Kiểm tra tính hợp lệ của các trường stage, handlingType, passiveMinutes.
 */
export function validateAnnotationIntegrity(
  catalog: Pick<ContractBundle, 'recipes'>,
  annotations: Record<string, Record<string, StepSidecarAnnotation>>
): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const recipeMap = new Map(catalog.recipes.map(r => [r.id, r]));

  for (const [recipeId, stepMap] of Object.entries(annotations)) {
    const recipe = recipeMap.get(recipeId);
    if (!recipe) {
      errors.push(`Công thức '${recipeId}' trong annotations không tồn tại trong danh mục catalog`);
      continue;
    }

    const validStepIds = new Set(recipe.steps.map(s => s.id));
    for (const [stepId, annotation] of Object.entries(stepMap)) {
      if (!validStepIds.has(stepId)) {
        errors.push(`Bước '${stepId}' của công thức '${recipeId}' không tồn tại trong danh mục các bước`);
      }
      if (!['prep', 'cook', 'rest', 'serve'].includes(annotation.stage)) {
        errors.push(`Giai đoạn '${annotation.stage}' ở bước '${stepId}' không hợp lệ`);
      }
      if (annotation.handlingType && !['raw', 'cooked', 'neutral'].includes(annotation.handlingType)) {
        errors.push(`handlingType '${annotation.handlingType}' ở bước '${stepId}' không hợp lệ`);
      }
      if (
        annotation.passiveMinutes !== undefined &&
        (annotation.passiveMinutes < 0 || !Number.isFinite(annotation.passiveMinutes))
      ) {
        errors.push(`passiveMinutes ở bước '${stepId}' phải là số không âm`);
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}
