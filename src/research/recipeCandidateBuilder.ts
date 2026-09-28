import type { CookingStep, Recipe, RecipeIngredient, Unit } from '../domain/types.ts';
import type { DishResearchDossier, RecipeCandidateResult, ResearchGap } from './types.ts';
import { slugifyVietnamese } from './normalizeDishQuery.ts';

const VALID_MEAL_TYPES = new Set(['breakfast', 'lunch', 'dinner', 'snack', 'drink']);
const ALLOWED_UNITS = new Set<Unit>(['g', 'kg', 'ml', 'l', 'piece', 'pack']);

export function buildRecipeCandidate(dossier: DishResearchDossier, variantId: string): RecipeCandidateResult {
  const variant = dossier.variants.find((v) => v.variantId === variantId);
  const gaps: ResearchGap[] = [];
  const warnings: string[] = [];

  if (!variant) {
    return {
      ok: false,
      gaps: [
        {
          gapId: 'gap-variant-not-found',
          field: 'variantId',
          description: `Không tìm thấy biến thể '${variantId}' trong hồ sơ nghiên cứu '${dossier.dossierId}'.`,
          impact: 'blocking',
        },
      ],
    };
  }

  // R21: No invented servings
  if (variant.servings.value === null || variant.servings.value <= 0) {
    gaps.push({
      gapId: 'gap-missing-servings',
      field: 'baseServings',
      description: 'Khẩu phần ăn (baseServings) chưa được xác định có nguồn từ tài liệu nghiên cứu.',
      impact: 'blocking',
    });
  }

  if (variant.servings.conflicts.length > 0) {
    gaps.push({
      gapId: 'gap-conflicting-servings',
      field: 'baseServings',
      description: 'Khẩu phần ăn đang có bất đồng giữa các nguồn, không tự ý lấy trung bình hoặc suy đoán.',
      impact: 'blocking',
    });
  }

  // Ingredients validation
  const recipeIngredients: RecipeIngredient[] = [];
  if (variant.ingredients.length === 0) {
    gaps.push({
      gapId: 'gap-no-ingredients',
      field: 'ingredients',
      description: 'Biến thể chưa có danh sách nguyên liệu nào.',
      impact: 'blocking',
    });
  }

  for (let i = 0; i < variant.ingredients.length; i++) {
    const line = variant.ingredients[i];
    let hasIngError = false;

    if (!line.resolvedIngredientId) {
      hasIngError = true;
      gaps.push({
        gapId: `gap-unresolved-ing-${i}`,
        field: `ingredients[${i}]`,
        description: `Nguyên liệu '${line.nameVi}' (${line.rawText}) chưa được liên kết với mã nguyên liệu chuẩn trong danh mục.`,
        impact: line.required === false ? 'warning' : 'blocking',
      });
    }

    if (!line.quantity || line.quantity.normalizedValue === null || !line.quantity.unit) {
      hasIngError = true;
      gaps.push({
        gapId: `gap-missing-qty-${i}`,
        field: `ingredients[${i}].quantity`,
        description: `Nguyên liệu '${line.nameVi}' thiếu định lượng chuẩn hóa hợp lệ.`,
        impact: line.required === false ? 'warning' : 'blocking',
      });
    } else {
      const unit = line.quantity.unit as Unit;
      if (!ALLOWED_UNITS.has(unit)) {
        hasIngError = true;
        gaps.push({
          gapId: `gap-invalid-unit-${i}`,
          field: `ingredients[${i}].quantity.unit`,
          description: `Đơn vị '${unit}' không nằm trong tập đơn vị cho phép của Recipe v1.`,
          impact: 'blocking',
        });
      }
    }

    if (line.role === 'unknown') {
      hasIngError = true;
      gaps.push({
        gapId: `gap-unknown-role-${i}`,
        field: `ingredients[${i}].role`,
        description: `Nguyên liệu '${line.nameVi}' chưa xác định được vai trò (role) từ tài liệu nghiên cứu.`,
        impact: 'blocking',
      });
    }

    if (line.required === 'unknown') {
      hasIngError = true;
      gaps.push({
        gapId: `gap-unknown-required-${i}`,
        field: `ingredients[${i}].required`,
        description: `Nguyên liệu '${line.nameVi}' chưa xác định được tính bắt buộc (required) từ tài liệu nghiên cứu.`,
        impact: 'blocking',
      });
    }

    if (!hasIngError && line.resolvedIngredientId && line.quantity?.normalizedValue !== null && line.quantity?.unit) {
      recipeIngredients.push({
        ingredientId: line.resolvedIngredientId,
        quantity: {
          value: line.quantity.normalizedValue,
          unit: line.quantity.unit as Unit,
        },
        role: line.role as RecipeIngredient['role'],
        required: line.required === true,
        scaling: 'linear',
      });
    }
  }

  // Timing validation (CAND-R01 & CAND-R02)
  if (
    variant.timing.prepMinutes.value === null ||
    variant.timing.prepMinutes.value === undefined ||
    variant.timing.prepMinutes.value <= 0
  ) {
    gaps.push({
      gapId: 'gap-missing-prep-minutes',
      field: 'prepMinutes',
      description: 'Thời gian chuẩn bị (prepMinutes) chưa được xác định có nguồn từ tài liệu nghiên cứu.',
      impact: 'blocking',
    });
  }

  if (
    variant.timing.cookMinutes.value === null ||
    variant.timing.cookMinutes.value === undefined ||
    variant.timing.cookMinutes.value <= 0
  ) {
    gaps.push({
      gapId: 'gap-missing-cook-minutes',
      field: 'cookMinutes',
      description: 'Thời gian nấu (cookMinutes) chưa được xác định có nguồn từ tài liệu nghiên cứu.',
      impact: 'blocking',
    });
  }

  // Steps validation
  const cookingSteps: CookingStep[] = [];
  if (variant.steps.length === 0) {
    gaps.push({
      gapId: 'gap-no-steps',
      field: 'steps',
      description: 'Biến thể chưa có bước hướng dẫn chế biến nào.',
      impact: 'blocking',
    });
  }

  for (let i = 0; i < variant.steps.length; i++) {
    const s = variant.steps[i];
    if (s.activeMinutes === null || s.activeMinutes === undefined || s.activeMinutes <= 0) {
      gaps.push({
        gapId: `gap-missing-active-minutes-${i}`,
        field: `steps[${i}].activeMinutes`,
        description: `Bước ${i + 1} ('${s.titleVi}') thiếu thời gian thực hiện chủ động (activeMinutes) có chứng thực.`,
        impact: 'blocking',
      });
    }

    cookingSteps.push({
      id: `step-${i + 1}`,
      titleVi: s.titleVi || `Bước ${i + 1}`,
      instructionVi: s.instructionVi,
      dependsOn: i > 0 ? [`step-${i}`] : [],
      activeMinutes: s.activeMinutes ?? 0,
      passiveMinutes: s.passiveMinutes ?? 0,
      equipment: s.equipment,
      foodSafetyNotes: s.foodSafetyNotes,
    });
  }

  const validMealTypes = variant.mealTypes.filter((m): m is 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'drink' =>
    VALID_MEAL_TYPES.has(m),
  );

  if (validMealTypes.length === 0) {
    gaps.push({
      gapId: 'gap-missing-meal-types',
      field: 'mealTypes',
      description: 'Biến thể chưa có thông tin bữa ăn (mealTypes) được xác thực từ tài liệu nghiên cứu.',
      impact: 'blocking',
    });
  }

  // Filter blocking gaps
  const blockingGaps = gaps.filter((g) => g.impact === 'blocking');
  if (blockingGaps.length > 0) {
    return {
      ok: false,
      gaps,
    };
  }

  const baseServings = variant.servings.value!;
  const prepMinutes = variant.timing.prepMinutes.value!;
  const cookMinutes = variant.timing.cookMinutes.value!;

  const minServings = baseServings;
  const maxServings = baseServings;
  const scalingNotes = 'Khả năng thay đổi khẩu phần chưa được xác minh; chỉ dùng baseServings đã có bằng chứng.';

  const recipeId = `recipe-${slugifyVietnamese(variant.nameVi)}`;

  // R28: Recipe emitted from research engine is strictly 'draft' or 'researched', never 'verified' or 'published'
  const recipe: Recipe = {
    schemaVersion: 1,
    id: recipeId,
    titleVi: variant.nameVi,
    status: 'draft',
    sourceIds: variant.sourceRefs,
    mealTypes: validMealTypes,
    baseServings,
    minServings,
    maxServings,
    prepMinutes,
    cookMinutes,
    requiredEquipment: variant.equipment.value,
    ingredients: recipeIngredients,
    steps: cookingSteps,
    nutrition: {
      status: variant.nutrition.status === 'known' ? 'partial' : 'unknown',
      sourceIds: variant.nutrition.sourceRefs,
      kcalPerServing: variant.nutrition.calories ?? undefined,
    },
    reviewedBy: null,
    reviewedAt: null,
    safetyReview: null,
    scalingNotes,
  };

  warnings.push('Công thức được tạo ở trạng thái draft. Cần thẩm định QA độc lập và phê duyệt Owner trước khi xuất bản.');

  return {
    ok: true,
    recipe,
    publicationEligible: false,
    warnings,
  };
}
