import type { Ingredient } from '../domain/types.ts';
import type { IngredientResolution } from './types.ts';
import { slugifyVietnamese } from './normalizeDishQuery.ts';

const norm = (s: string) => s.normalize('NFC').trim().toLocaleLowerCase('vi');

// Distinct forms/cuts that must NEVER be silently merged (ADR-004 / domain invariants)
const NON_MERGEABLE_PAIRS: Array<[string, string]> = [
  ['thịt ba chỉ', 'thịt heo'],
  ['thịt ba rọi', 'thịt heo'],
  ['thịt nạc vai', 'thịt heo'],
  ['thịt xay', 'thịt heo'],
  ['thịt nạc dăm', 'thịt heo'],
  ['sốt cà chua', 'cà chua'],
  ['tương cà', 'cà chua'],
  ['cà chua bi', 'cà chua'],
  ['nước cốt dừa', 'dừa'],
  ['dầu dừa', 'dừa'],
];

export function resolveIngredient(
  rawName: string,
  catalogIngredients: Ingredient[],
): IngredientResolution {
  if (!rawName || !rawName.trim()) {
    return { kind: 'unresolved', rawName: rawName ?? '' };
  }

  const queryNorm = norm(rawName);

  // 1. Exact ID match
  const byId = catalogIngredients.find((i) => i.id.toLowerCase() === rawName.trim().toLowerCase());
  if (byId) {
    return { kind: 'resolved', ingredientId: byId.id, canonicalNameVi: byId.nameVi };
  }

  // 2. Exact canonical nameVi match
  const byName = catalogIngredients.find((i) => norm(i.nameVi) === queryNorm);
  if (byName) {
    return { kind: 'resolved', ingredientId: byName.id, canonicalNameVi: byName.nameVi };
  }

  // 3. Exact alias match
  const byAlias = catalogIngredients.filter((i) => i.aliases.some((a) => norm(a) === queryNorm));
  if (byAlias.length === 1) {
    return { kind: 'resolved', ingredientId: byAlias[0].id, canonicalNameVi: byAlias[0].nameVi };
  }
  if (byAlias.length > 1) {
    return {
      kind: 'ambiguous',
      rawName,
      candidates: byAlias.map((i) => i.id),
    };
  }

  // 4. Check non-mergeable distinct cuts/derivatives before substring heuristics
  for (const [distinctForm, baseIngredient] of NON_MERGEABLE_PAIRS) {
    if (queryNorm === distinctForm || queryNorm.includes(distinctForm)) {
      return {
        kind: 'candidate',
        suggestedId: `ing-${slugifyVietnamese(distinctForm)}`,
        nameVi: rawName.trim(),
        form: distinctForm,
        reason: `'${rawName}' là dạng/phần thịt đặc thù ('${distinctForm}'), không được tự động gộp vào '${baseIngredient}' khi chưa có quy tắc phân rã.`,
      };
    }
  }

  // 5. Check partial / substring matches
  const partialMatches = catalogIngredients.filter((i) => {
    const iName = norm(i.nameVi);
    return iName.includes(queryNorm) || queryNorm.includes(iName);
  });

  if (partialMatches.length === 1) {
    const matched = partialMatches[0];
    const mName = norm(matched.nameVi);
    // If query has extra specific words (e.g. "trứng gà ta" vs "trứng gà"), suggest candidate
    if (queryNorm !== mName && (queryNorm.length > mName.length + 3 || mName.length > queryNorm.length + 3)) {
      return {
        kind: 'candidate',
        suggestedId: `ing-${slugifyVietnamese(rawName)}`,
        nameVi: rawName.trim(),
        form: null,
        reason: `Tìm thấy nguyên liệu gần giống '${matched.nameVi}' (${matched.id}) nhưng có sai khác về độ chi tiết. Đề xuất xem xét tạo candidate riêng.`,
      };
    }
    return { kind: 'resolved', ingredientId: matched.id, canonicalNameVi: matched.nameVi };
  }

  if (partialMatches.length > 1) {
    return {
      kind: 'ambiguous',
      rawName,
      candidates: partialMatches.map((i) => i.id),
    };
  }

  // 6. Unresolved
  return {
    kind: 'unresolved',
    rawName,
  };
}
