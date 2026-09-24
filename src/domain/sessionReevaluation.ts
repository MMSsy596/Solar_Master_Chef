/**
 * @file sessionReevaluation.ts
 * Nghiệp vụ rà soát và di trú phiên làm việc (Session Reevaluation / Migration).
 * Đảm bảo:
 * 1. Mọi món đã chọn tồn tại và đủ điều kiện (eligible) theo môi trường hiện tại (public / qa).
 * 2. Số suất nằm trong khoảng hợp lệ [minServings, maxServings] của công thức.
 * 3. Tính toán lại phân bổ kho (allocation) từ kho gốc để xác nhận tính khả thi.
 * 4. Báo cáo các món không còn hợp lệ hoặc bị loại bỏ để người dùng xác nhận rõ ràng trước khi nâng catalogRevision.
 */

import type {
  ContractBundle,
  MenuSelection,
  InventoryLot,
  AllocationResult,
} from './types';
import { getEligibleRecipes, type RecipeExposure } from './recipeEligibility';
import { allocateMenu } from './allocate';

export interface IneligibleSelectionReport {
  selectionId: string;
  recipeId: string;
  reason: 'NOT_FOUND' | 'INELIGIBLE_FOR_EXPOSURE' | 'SERVINGS_OUT_OF_BOUNDS';
  message: string;
}

export interface SessionReevaluationResult {
  ok: boolean;
  canMigrate: boolean;
  ineligibleSelections: IneligibleSelectionReport[];
  adjustedSelections: MenuSelection[];
  allocation: AllocationResult | null;
  allocationErrors: string[];
  warnings: string[];
}

export function reevaluateSessionAgainstCatalog(options: {
  catalog: Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'>;
  selections: MenuSelection[];
  inventorySnapshot: InventoryLot[];
  asOfDate: string;
  exposure?: RecipeExposure;
}): SessionReevaluationResult {
  const { catalog, selections, inventorySnapshot, asOfDate, exposure = 'public' } = options;

  const eligibleRecipes = getEligibleRecipes(catalog.recipes, exposure);
  const eligibleMap = new Map(eligibleRecipes.map(r => [r.id, r]));
  const allRecipeMap = new Map(catalog.recipes.map(r => [r.id, r]));

  const ineligibleSelections: IneligibleSelectionReport[] = [];
  const adjustedSelections: MenuSelection[] = [];
  const warnings: string[] = [];

  for (const sel of selections) {
    const recipe = allRecipeMap.get(sel.recipeId);
    if (!recipe) {
      ineligibleSelections.push({
        selectionId: sel.selectionId,
        recipeId: sel.recipeId,
        reason: 'NOT_FOUND',
        message: `Công thức "${sel.recipeId}" không còn tồn tại trong danh mục`,
      });
      continue;
    }

    if (!eligibleMap.has(sel.recipeId)) {
      ineligibleSelections.push({
        selectionId: sel.selectionId,
        recipeId: sel.recipeId,
        reason: 'INELIGIBLE_FOR_EXPOSURE',
        message: `Món "${recipe.titleVi}" không đủ điều kiện cho môi trường ${exposure}`,
      });
      continue;
    }

    let servings = sel.servings;
    if (servings < recipe.minServings || servings > recipe.maxServings) {
      warnings.push(
        `Số suất của món "${recipe.titleVi}" (${servings}) đã được điều chỉnh về khoảng hợp lệ [${recipe.minServings}, ${recipe.maxServings}]`
      );
      servings = Math.max(recipe.minServings, Math.min(recipe.maxServings, servings));
    }

    adjustedSelections.push({
      ...sel,
      servings,
    });
  }

  // Nếu có món không hợp lệ, không thể tự động migrate nếu chưa được xử lý
  if (ineligibleSelections.length > 0) {
    return {
      ok: false,
      canMigrate: false,
      ineligibleSelections,
      adjustedSelections,
      allocation: null,
      allocationErrors: [`Phát hiện ${ineligibleSelections.length} món không hợp lệ trong phiên`],
      warnings,
    };
  }

  if (!asOfDate) {
    const message = 'Thiếu ngày tham chiếu để rà soát phiên làm việc.';
    return {
      ok: false,
      canMigrate: false,
      ineligibleSelections: [],
      adjustedSelections,
      allocation: null,
      allocationErrors: [message],
      warnings: [...warnings, message],
    };
  }

  // Thử tính toán phân bổ kho từ snapshot kho gốc
  const allocRes = allocateMenu({
    catalog,
    selections: adjustedSelections,
    inventorySnapshot,
    snapshotId: 'reeval-snapshot',
    asOfDate,
  });

  if (!allocRes.ok) {
    return {
      ok: false,
      canMigrate: false,
      ineligibleSelections: [],
      adjustedSelections,
      allocation: null,
      allocationErrors: allocRes.errors,
      warnings: [...warnings, ...allocRes.errors],
    };
  }

  return {
    ok: true,
    canMigrate: true,
    ineligibleSelections: [],
    adjustedSelections,
    allocation: allocRes.value,
    allocationErrors: [],
    warnings: [...warnings, ...allocRes.value.warnings],
  };
}
