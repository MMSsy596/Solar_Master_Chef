import { validateAllocationResult, validateBundle } from './contract';
import { scaleRecipe } from './scale';
import type {
  AllocationLine, AllocationResult, ContractBundle, InventoryLot, MenuSelection,
  Quantity, ShoppingLine, Unit, ValidationResult,
} from './types';
import { addQuantities, convertQuantity, normalizeQuantity } from './units';

/** Only original persisted lots may be supplied here: never pass a prior result.remaining. */
export interface AllocateInput {
  catalog: Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'>;
  selections: MenuSelection[];
  inventorySnapshot: InventoryLot[];
  snapshotId: string;
  asOfDate: string;
}

const fail = (errors: string[]): ValidationResult<AllocationResult> => ({ ok: false, errors });
const amount = (value: number, unit: Unit): Quantity => ({ value, unit });
const validDate = (date: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
};

/**
 * Pure v1 draft allocation. Selections retain caller order; eligible safe known lots
 * are consumed by expiry date (no expiry last), then lexical lot ID. Expiry is an
 * explicit ISO calendar-date comparison: expiryDate == asOfDate remains eligible.
 * Unknown safe quantities never become known zero, a final purchase quantity, or
 * an assignment. An explicit review-line override is caller confirmation only,
 * NOT evidence of food safety, validated provenance, or published recipe status.
 */
export function allocateMenu(input: AllocateInput): ValidationResult<AllocationResult> {
  if (!input || typeof input !== 'object' || !input.catalog ||
      !Array.isArray(input.selections) || !Array.isArray(input.inventorySnapshot))
    return fail(['Allocation requires a catalog, menu selections and original inventory snapshot']);
  if (typeof input.snapshotId !== 'string' || !input.snapshotId.trim() ||
      input.snapshotId.trim() !== input.snapshotId)
    return fail(['A nonblank, trimmed snapshotId is required']);
  if (typeof input.asOfDate !== 'string' || !validDate(input.asOfDate))
    return fail(['asOfDate must be a valid ISO calendar date YYYY-MM-DD']);

  const bundle: ContractBundle = { ...input.catalog, selections: input.selections,
    lots: input.inventorySnapshot };
  const checked = validateBundle(bundle);
  if (!checked.ok) return fail(checked.errors);

  try {
    const inventorySnapshot = structuredClone(input.inventorySnapshot);
    const remaining = structuredClone(input.inventorySnapshot);
    const recipes = new Map(input.catalog.recipes.map(r => [r.id, r]));
    const ingredients = new Map(input.catalog.ingredients.map(i => [i.id, i]));
    const warnings: string[] = [];

    // Keep all calculations in normalized base units. Original lot units are restored
    // only in the result.remaining copy, never by changing the user's stock snapshot.
    const available = new Map<string, Quantity>();
    const candidates = new Map<string, InventoryLot[]>();
    const unknownIds = new Set<string>();
    for (const item of inventorySnapshot) {
      if (item.stock.kind === 'unknown' && item.safetyStatus === 'safe') {
        // Mirrors frozen v1 validator: safe unknown is flagged even if the lot is expired.
        unknownIds.add(item.ingredientId);
        warnings.push(`Unknown stock for ingredient ${item.ingredientId}, lot ${item.id}; confirm quantity before final purchase`);
      }
      if (item.expiryDate !== undefined && item.expiryDate < input.asOfDate) {
        warnings.push(`Expired lot ${item.id} excluded from automatic allocation`);
        continue;
      }
      if (item.safetyStatus !== 'safe') {
        warnings.push(`Lot ${item.id} excluded because safety status is ${item.safetyStatus}`);
        continue;
      }
      if (item.stock.kind !== 'known') continue;
      const normalized = normalizeQuantity(item.stock.quantity);
      available.set(item.id, normalized);
      const list = candidates.get(item.ingredientId) ?? [];
      list.push(item);
      candidates.set(item.ingredientId, list);
    }
    for (const list of candidates.values()) list.sort((a, b) => {
      const expiryA = a.expiryDate ?? '9999-12-31';
      const expiryB = b.expiryDate ?? '9999-12-31';
      if (expiryA !== expiryB) return expiryA < expiryB ? -1 : 1;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });

    const perDish: AllocationResult['perDish'] = [];
    const totals = new Map<string, ShoppingLine>();
    for (const selection of input.selections) {
      const recipe = recipes.get(selection.recipeId);
      if (!recipe) return fail([`Unknown recipe ${selection.recipeId}`]);
      const scaled = scaleRecipe(recipe, { servings: selection.servings });
      if (!scaled.ok) return fail(scaled.errors.map(e => `${selection.selectionId}: ${e}`));
      const lines: AllocationLine[] = [];
      const selectedIds = new Set(recipe.ingredients.map(line => line.ingredientId));
      for (const key of Object.keys(selection.overrides ?? {}))
        if (!selectedIds.has(key)) return fail([`${selection.selectionId}: unknown override ${key}`]);

      for (const scaledLine of scaled.value.ingredients) {
        const ingredient = ingredients.get(scaledLine.ingredientId);
        if (!ingredient) return fail([`Unknown ingredient ${scaledLine.ingredientId}`]);
        const override = selection.overrides?.[scaledLine.ingredientId];
        let requested: Quantity;
        if (scaledLine.requiresReview || scaledLine.quantity === null) {
          if (!override) return fail([`${selection.selectionId}/${ingredient.id}: unresolved review quantity requires explicit confirmation`]);
          // The declared source quantity supplies the dimension, not a conversion factor.
          const original = recipe.ingredients.find(line => line.ingredientId === ingredient.id);
          if (!original) return fail([`Missing original recipe line ${ingredient.id}`]);
          requested = convertQuantity(override, original.quantity.unit);
        } else {
          requested = scaledLine.quantity;
          if (override) {
            const equivalent = convertQuantity(override, requested.unit);
            const expectedBase = normalizeQuantity(requested).value;
            const actualBase = normalizeQuantity(equivalent).value;
            if (Math.abs(expectedBase - actualBase) > 1e-9 * Math.max(1, expectedBase, actualBase))
              return fail([`${selection.selectionId}/${ingredient.id}: override conflicts with selected servings; recalculate portions first`]);
          }
        }
        const required = normalizeQuantity(requested);
        if (!Number.isFinite(required.value) || required.value <= 0)
          return fail([`${selection.selectionId}/${ingredient.id}: finite positive confirmed quantity required`]);
        const assignments: AllocationLine['assignments'] = [];
        let shortage = required.value;
        for (const candidate of candidates.get(ingredient.id) ?? []) {
          if (shortage <= 0) break;
          const stock = available.get(candidate.id);
          if (!stock) return fail([`Missing available amount for lot ${candidate.id}`]);
          if (stock.unit !== required.unit)
            return fail([`${selection.selectionId}/${ingredient.id}: incompatible stock unit in lot ${candidate.id}`]);
          const taken = Math.min(shortage, stock.value);
          if (taken <= 0) continue;
          const left = stock.value - taken;
          shortage -= taken;
          if (!Number.isFinite(left) || !Number.isFinite(shortage) || left < 0 || shortage < 0)
            return fail([`Non-finite or negative allocation for lot ${candidate.id}`]);
          available.set(candidate.id, amount(left, stock.unit));
          assignments.push({ lotId: candidate.id, quantity: amount(taken, stock.unit) });
        }
        const assigned = required.value - shortage;
        const unknownStock = unknownIds.has(ingredient.id);
        const line: AllocationLine = {
          ingredientId: ingredient.id, requiredTotal: required,
          assignedFromStock: amount(assigned, required.unit),
          shortage: amount(shortage, required.unit), unknownStock,
          purchaseQuantity: unknownStock ? null : amount(shortage, required.unit),
          consumers: [selection.selectionId], assignments,
        };
        lines.push(line);
        const prior = totals.get(ingredient.id);
        if (!prior) {
          const { assignments: _assignments, ...summary } = line;
          void _assignments;
          totals.set(ingredient.id, summary);
        } else {
          const combinedShortage = addQuantities(prior.shortage, line.shortage);
          const combinedUnknown = prior.unknownStock || line.unknownStock;
          totals.set(ingredient.id, {
            ingredientId: ingredient.id,
            requiredTotal: addQuantities(prior.requiredTotal, line.requiredTotal),
            assignedFromStock: addQuantities(prior.assignedFromStock, line.assignedFromStock),
            shortage: combinedShortage, unknownStock: combinedUnknown,
            purchaseQuantity: combinedUnknown ? null : { ...combinedShortage },
            consumers: [...prior.consumers, selection.selectionId],
          });
        }
      }
      perDish.push({ selectionId: selection.selectionId, lines });
    }

    for (const item of remaining) {
      if (item.stock.kind !== 'known') continue;
      const left = available.get(item.id);
      if (left) item.stock = { kind: 'known', quantity: convertQuantity(left, item.stock.quantity.unit) };
    }
    const result: AllocationResult = {
      schemaVersion: 1, snapshotId: input.snapshotId, inventorySnapshot,
      perDish, shopping: { schemaVersion: 1, snapshotId: input.snapshotId, lines: [...totals.values()] },
      remaining, warnings,
    };
    const structural = validateAllocationResult(result);
    if (!structural.ok) return fail(structural.errors);
    const crossChecked = validateBundle({ ...bundle, allocation: result });
    if (!crossChecked.ok) return fail(crossChecked.errors);
    return { ok: true, value: result, errors: [] };
  } catch (error) {
    return fail([`Allocation rejected: ${error instanceof Error ? error.message : 'invalid input or arithmetic'}`]);
  }
}
