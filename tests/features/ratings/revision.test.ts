import { describe, it, expect } from 'vitest';
import { getRecipeContentRevision } from '../../../src/features/ratings/revision';
import { assessRatingFreshness, type PersonalRatingRecord } from '../../../src/features/ratings/types';
import { recipe as fixtureRecipe } from '../../fixtures/contract';
import type { Recipe } from '../../../src/domain/types';

describe('Recipe Content Revision Fingerprint (AGY-MVP-CODE-01 / Issue #61)', () => {
  const baseRecipe = structuredClone(fixtureRecipe) as unknown as Recipe;

  it('1. cùng nội dung công thức luôn tạo ra cùng một mã phiên bản (deterministic idempotent hash)', () => {
    const r1 = structuredClone(baseRecipe);
    const r2 = structuredClone(baseRecipe);

    const rev1 = getRecipeContentRevision(r1);
    const rev2 = getRecipeContentRevision(r2);

    expect(rev1).toBe(rev2);
    expect(rev1).toMatch(/^recipe-rev-[0-9a-f]{16}$/);
  });

  it('2. thay đổi định lượng nguyên liệu tạo ra mã phiên bản khác nhau', () => {
    const original = structuredClone(baseRecipe);
    const changed = structuredClone(baseRecipe);
    changed.ingredients[0].quantity = { value: 950, unit: 'g' };

    const revOriginal = getRecipeContentRevision(original);
    const revChanged = getRecipeContentRevision(changed);

    expect(revOriginal).not.toBe(revChanged);
  });

  it('3. thay đổi bước nấu hoặc hướng dẫn thực hiện tạo ra mã phiên bản khác nhau', () => {
    const original = structuredClone(baseRecipe);
    const changed = structuredClone(baseRecipe);
    changed.steps[0].instructionVi = 'Thái mỏng miếng thịt dọc thớ 2mm thay vì vuông';

    const revOriginal = getRecipeContentRevision(original);
    const revChanged = getRecipeContentRevision(changed);

    expect(revOriginal).not.toBe(revChanged);

    // Thêm bước mới
    const addedStep = structuredClone(baseRecipe);
    addedStep.steps.push({
      id: 'rest',
      titleVi: 'Nghỉ thịt',
      instructionVi: 'Để thịt nghỉ 5 phút trước khi thái',
      activeMinutes: 0,
      passiveMinutes: 5,
      dependsOn: ['cook'],
      equipment: [],
    });
    expect(getRecipeContentRevision(addedStep)).not.toBe(revOriginal);
  });

  it('4. thay đổi nội dung trọng yếu khác (tiêu đề, số suất, thiết bị, an toàn) tạo ra mã phiên bản khác nhau', () => {
    const original = structuredClone(baseRecipe);
    const revOriginal = getRecipeContentRevision(original);

    // Thay đổi số suất
    const changedServings = structuredClone(baseRecipe);
    changedServings.baseServings = 6;
    expect(getRecipeContentRevision(changedServings)).not.toBe(revOriginal);

    // Thay đổi tiêu đề
    const changedTitle = structuredClone(baseRecipe);
    changedTitle.titleVi = 'Món thịt kho tàu cải tiến';
    expect(getRecipeContentRevision(changedTitle)).not.toBe(revOriginal);

    // Thay đổi thiết bị yêu cầu
    const changedEquipment = structuredClone(baseRecipe);
    changedEquipment.requiredEquipment = ['nồi áp suất'];
    expect(getRecipeContentRevision(changedEquipment)).not.toBe(revOriginal);

    // Thay đổi safety review
    const changedSafety = structuredClone(baseRecipe);
    changedSafety.safetyReview = {
      reviewedBy: 'kiem-dinh-vien-01',
      reviewedAt: '2026-09-26T12:00:00.000Z',
    };
    expect(getRecipeContentRevision(changedSafety)).not.toBe(revOriginal);
  });

  it('5. bản ghi đánh giá lưu theo mã fingerprint cũ được phát hiện là stale khi công thức thay đổi', () => {
    const v1Recipe = structuredClone(baseRecipe);
    const v1Revision = getRecipeContentRevision(v1Recipe);

    // Lưu rating với v1Revision
    const savedRating: PersonalRatingRecord = {
      schemaVersion: 1,
      recipeId: v1Recipe.id,
      recipeRevision: v1Revision,
      rating: 5,
      notes: 'Đúng vị, nêm 800g thịt rất chuẩn',
      createdAt: '2026-09-20T10:00:00.000Z',
      updatedAt: '2026-09-20T10:00:00.000Z',
    };

    // Khi công thức giữ nguyên: đánh giá fresh
    const freshCheck = assessRatingFreshness(savedRating, v1Revision);
    expect(freshCheck.isStale).toBe(false);
    expect(freshCheck.staleReason).toBeUndefined();

    // Công thức bị chỉnh sửa nguyên liệu: tạo ra fingerprint v2
    const v2Recipe = structuredClone(baseRecipe);
    v2Recipe.ingredients[0].quantity = { value: 600, unit: 'g' };
    const v2Revision = getRecipeContentRevision(v2Recipe);
    expect(v2Revision).not.toBe(v1Revision);

    // Đánh giá cũ được nhận diện là stale đối với công thức v2
    const staleCheck = assessRatingFreshness(savedRating, v2Revision);
    expect(staleCheck.isStale).toBe(true);
    expect(staleCheck.staleReason).toBeDefined();
    expect(staleCheck.staleReason).toContain(v1Revision);
    expect(staleCheck.staleReason).toContain(v2Revision);
  });

  it('6. schemaVersion giữ nguyên ở mức 1 không ngăn cản việc phát hiện stale khi nội dung thay đổi', () => {
    const rA = structuredClone(baseRecipe);
    const rB = structuredClone(baseRecipe);

    // Cả hai đều có schemaVersion = 1 (frozen contract)
    expect(rA.schemaVersion).toBe(1);
    expect(rB.schemaVersion).toBe(1);

    // rB thay đổi thời gian nấu từ 1 phút lên 15 phút
    rB.cookMinutes = 15;

    const revA = getRecipeContentRevision(rA);
    const revB = getRecipeContentRevision(rB);

    // schemaVersion không đổi nhưng fingerprint thay đổi
    expect(revA).not.toBe(revB);

    const savedRatingForA: PersonalRatingRecord = {
      schemaVersion: 1,
      recipeId: rA.id,
      recipeRevision: revA,
      rating: 4,
      notes: '',
      createdAt: '2026-09-26T00:00:00.000Z',
      updatedAt: '2026-09-26T00:00:00.000Z',
    };

    // Khi công thức rB được tải, dù schemaVersion vẫn là 1, stale vẫn được phát hiện chính xác
    const freshness = assessRatingFreshness(savedRatingForA, revB);
    expect(freshness.isStale).toBe(true);
  });
});
