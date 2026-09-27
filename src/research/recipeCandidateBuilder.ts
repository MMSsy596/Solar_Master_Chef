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
    if (!line.resolvedIngredientId) {
      gaps.push({
        gapId: `gap-unresolved-ing-${i}`,
        field: `ingredients[${i}]`,
        description: `Nguyên liệu '${line.nameVi}' (${line.rawText}) chưa được liên kết với mã nguyên liệu chuẩn trong danh mục.`,
        impact: line.required === true ? 'blocking' : 'warning',
      });
      continue;
    }

    if (!line.quantity || line.quantity.normalizedValue === null || !line.quantity.unit) {
      gaps.push({
        gapId: `gap-missing-qty-${i}`,
        field: `ingredients[${i}].quantity`,
        description: `Nguyên liệu '${line.nameVi}' thiếu định lượng chuẩn hóa hợp lệ.`,
        impact: line.required === true ? 'blocking' : 'warning',
      });
      continue;
    }

    const unit = line.quantity.unit as Unit;
    if (!ALLOWED_UNITS.has(unit)) {
      gaps.push({
        gapId: `gap-invalid-unit-${i}`,
        field: `ingredients[${i}].quantity.unit`,
        description: `Đơn vị '${unit}' không nằm trong tập đơn vị cho phép của Recipe v1.`,
        impact: 'blocking',
      });
      continue;
    }

    let role: RecipeIngredient['role'] = 'secondary';
    if (line.role === 'main' || line.role === 'seasoning') {
      role = line.role;
    }

    recipeIngredients.push({
      ingredientId: line.resolvedIngredientId,
      quantity: {
        value: line.quantity.normalizedValue,
        unit,
      },
      role,
      required: line.required !== false,
      scaling: 'linear',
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
    cookingSteps.push({
      id: `step-${i + 1}`,
      titleVi: s.titleVi || `Bước ${i + 1}`,
      instructionVi: s.instructionVi,
      dependsOn: i > 0 ? [`step-${i}`] : [],
      activeMinutes: s.activeMinutes ?? 5,
      passiveMinutes: s.passiveMinutes ?? 0,
      equipment: s.equipment,
      foodSafetyNotes: s.foodSafetyNotes,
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
  const prepMinutes = variant.timing.prepMinutes.value ?? 10;
  const cookMinutes = variant.timing.cookMinutes.value ?? 15;

  const validMealTypes = variant.mealTypes.filter((m): m is 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'drink' =>
    VALID_MEAL_TYPES.has(m),
  );

  const recipeId = `recipe-${slugifyVietnamese(variant.nameVi)}`;

  // R28: Recipe emitted from research engine is strictly 'draft' or 'researched', never 'verified' or 'published'
  const recipe: Recipe = {
    schemaVersion: 1,
    id: recipeId,
    titleVi: variant.nameVi,
    status: 'draft',
    sourceIds: variant.sourceRefs,
    mealTypes: validMealTypes.length > 0 ? validMealTypes : ['lunch', 'dinner'],
    baseServings,
    minServings: Math.max(1, Math.floor(baseServings / 2)),
    maxServings: Math.max(baseServings * 2, baseServings + 2),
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
    scalingNotes: 'Tỷ lệ định lượng tự động tính toán từ hồ sơ nghiên cứu.',
  };

  warnings.push('Công thức được tạo ở trạng thái draft. Cần thẩm định QA độc lập và phê duyệt Owner trước khi xuất bản.');

  return {
    ok: true,
    recipe,
    publicationEligible: false,
    warnings,
  };
}
