import { describe, it, expect } from 'vitest';
import { reevaluateSessionAgainstCatalog } from '../../src/domain/sessionReevaluation';
import { defaultCatalogBundle } from '../../src/data/defaultCatalog';
import type { MenuSelection, InventoryLot } from '../../src/domain/types';

describe('T10 - sessionReevaluation domain logic', () => {
  const catalog = defaultCatalogBundle;

  const inventorySnapshot: InventoryLot[] = [
    {
      schemaVersion: 1,
      id: 'lot-egg',
      ingredientId: 'egg-chicken-raw',
      form: 'raw-whole-in-shell-size-unspecified',
      stock: { kind: 'known', quantity: { value: 10, unit: 'piece' } },
      safetyStatus: 'safe',
    },
    {
      schemaVersion: 1,
      id: 'lot-tomato',
      ingredientId: 'tomato-fresh-raw',
      form: 'fresh-whole-raw-variety-unspecified',
      stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } },
      safetyStatus: 'safe',
    },
  ];

  it('từ chối di trú trong môi trường public nếu phiên chứa món fixture hoặc draft', () => {
    const selections: MenuSelection[] = [
      { schemaVersion: 1, selectionId: 'sel-1', recipeId: 'fixture-egg-tomato', servings: 4 },
    ];

    const result = reevaluateSessionAgainstCatalog({
      catalog,
      selections,
      inventorySnapshot,
      asOfDate: '2026-09-24',
      exposure: 'public',
    });

    expect(result.ok).toBe(false);
    expect(result.canMigrate).toBe(false);
    expect(result.ineligibleSelections.length).toBe(1);
    expect(result.ineligibleSelections[0].reason).toBe('INELIGIBLE_FOR_EXPOSURE');
  });

  it('cho phép di trú món fixture trong môi trường QA', () => {
    const selections: MenuSelection[] = [
      { schemaVersion: 1, selectionId: 'sel-1', recipeId: 'fixture-egg-tomato', servings: 4 },
    ];

    const result = reevaluateSessionAgainstCatalog({
      catalog,
      selections,
      inventorySnapshot,
      asOfDate: '2026-09-24',
      exposure: 'qa',
    });

    expect(result.ok).toBe(true);
    expect(result.canMigrate).toBe(true);
    expect(result.allocation).not.toBeNull();
  });

  it('báo cáo lỗi NOT_FOUND khi món đã chọn bị xóa khỏi catalog', () => {
    const selections: MenuSelection[] = [
      { schemaVersion: 1, selectionId: 'sel-1', recipeId: 'non-existent-dish', servings: 4 },
    ];

    const result = reevaluateSessionAgainstCatalog({
      catalog,
      selections,
      inventorySnapshot,
      asOfDate: '2026-09-24',
      exposure: 'public',
    });

    expect(result.ok).toBe(false);
    expect(result.ineligibleSelections[0].reason).toBe('NOT_FOUND');
  });

  it('điều chỉnh servings nằm ngoài khoảng [minServings, maxServings] và đưa ra cảnh báo', () => {
    // fixture-egg-tomato có minServings: 2, maxServings: 8
    const selections: MenuSelection[] = [
      { schemaVersion: 1, selectionId: 'sel-1', recipeId: 'fixture-egg-tomato', servings: 10 },
    ];

    const result = reevaluateSessionAgainstCatalog({
      catalog,
      selections,
      inventorySnapshot,
      asOfDate: '2026-09-24',
      exposure: 'qa',
    });

    expect(result.ok).toBe(true);
    expect(result.adjustedSelections[0].servings).toBe(8); // clamped to maxServings = 8
    expect(result.warnings.some(w => w.includes('Số suất'))).toBe(true);
  });
});
