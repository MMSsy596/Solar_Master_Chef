import { validateAllocationResult, validateIngredient, validateSource } from './contract';
import { normalizeQuantity } from './units';
import type { AllocationResult, Ingredient, Quantity, Source, ValidationResult } from './types';

/** Synthetic test offers only. Caller-supplied metadata cannot establish real SKU provenance. */
export interface ReviewedPackOffer {
  ingredientId: string;
  form: string;
  skuId: string;
  packContent: Quantity;
  retailUnit: 'pack';
  sourceId: string;
  labelEvidenceRef: string;
  reviewedBy: string;
  reviewedAt: string;
}

export interface PurchasePlanLine {
  ingredientId: string;
  form: string;
  skuId: string | null;
  requiredTotal: Quantity;
  assignedFromStock: Quantity;
  knownShortage: Quantity;
  unknownStock: boolean;
  exactNeeded: Quantity | null;
  consumers: string[];
  buyQuantity: Quantity | null;
  packCount: number | null;
  expectedSurplus: Quantity | null;
  status: 'none-needed' | 'unresolved-stock' | 'unresolved-pack' | 'unresolved-precision' | 'pack-rounded';
  reason?: string;
}
export interface PurchasePlan { snapshotId: string; lines: PurchasePlanLine[]; warnings: string[] }
export interface ShoppingInput {
  allocation: AllocationResult;
  ingredients: readonly Ingredient[];
  sources: readonly Source[];
  reviewedPacks: readonly ReviewedPackOffer[];
  eligibleSelectionIds: readonly string[];
}

const error = (errors: string[]): ValidationResult<PurchasePlan> => ({ ok: false, errors });
const nonblank = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.trim() === value;
const validDay = (value: unknown): boolean => {
  if (!nonblank(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value;
};
const copy = (quantity: Quantity): Quantity => ({ value: quantity.value, unit: quantity.unit });

/** A derived read-only view of ONE already validated T06 allocation, never a second allocation. */
export function aggregateShopping(input: ShoppingInput): ValidationResult<PurchasePlan> {
  if (!input || typeof input !== 'object' || !Array.isArray(input.ingredients) ||
      !Array.isArray(input.sources) || !Array.isArray(input.reviewedPacks) ||
      !Array.isArray(input.eligibleSelectionIds))
    return error(['Shopping requires an allocation, ingredients, sources, offers and eligible selections']);
  const checked = validateAllocationResult(input.allocation);
  if (!checked.ok) return error(checked.errors);
  const allocation = checked.value;
  const errors: string[] = [];
  const ingredients = new Map<string, Ingredient>();
  const sources = new Set<string>();
  for (const ingredient of input.ingredients) {
    const validated = validateIngredient(ingredient);
    if (!validated.ok) errors.push(...validated.errors);
    else {
      if (ingredients.has(ingredient.id)) errors.push(`Duplicate ingredient ID ${ingredient.id}`);
      ingredients.set(ingredient.id, ingredient);
    }
  }
  for (const source of input.sources) {
    const validated = validateSource(source);
    if (!validated.ok) errors.push(...validated.errors);
    else {
      if (sources.has(source.id)) errors.push(`Duplicate source ID ${source.id}`);
      sources.add(source.id);
    }
  }
  const eligible = new Set<string>();
  const present = new Set(allocation.perDish.map(dish => dish.selectionId));
  for (const id of input.eligibleSelectionIds) {
    if (!nonblank(id)) errors.push('Eligible selection ID must be a nonblank trimmed string');
    else {
      if (eligible.has(id)) errors.push(`Duplicate eligible selection ID ${id}`);
      if (!present.has(id)) errors.push(`Eligible selection ${id} has no corresponding allocation`);
      eligible.add(id);
    }
  }
  const shoppingIds = new Set(allocation.shopping.lines.map(line => line.ingredientId));
  for (const line of allocation.shopping.lines) {
    if (!ingredients.has(line.ingredientId)) errors.push(`Missing catalog ingredient ${line.ingredientId}`);
    for (const consumer of line.consumers)
      if (!eligible.has(consumer)) errors.push(`Consumer ${consumer} is not an eligible confirmed selection`);
  }
  const offers = new Map<string, ReviewedPackOffer[]>();
  for (const offer of input.reviewedPacks) {
    if (!offer || !nonblank(offer.ingredientId)) {
      errors.push('Pack offer requires a nonblank ingredient identity');
      continue;
    }
    if (!shoppingIds.has(offer.ingredientId)) {
      errors.push(`Orphan pack offer for ingredient ${offer.ingredientId}`);
      continue;
    }
    const group = offers.get(offer.ingredientId) ?? [];
    group.push(offer);
    offers.set(offer.ingredientId, group);
  }
  if (errors.length) return error(errors);

  const warnings = [...allocation.warnings];
  if (input.reviewedPacks.length) warnings.push(
    'SYNTHETIC ONLY: caller-supplied SKU/reviewer/source fields are not approved retail evidence; never publish real pack suggestions');
  const lines: PurchasePlanLine[] = allocation.shopping.lines.map(line => {
    const ingredient = ingredients.get(line.ingredientId)!;
    const normalizedShortage = normalizeQuantity(line.shortage);
    const result: PurchasePlanLine = {
      ingredientId: line.ingredientId,
      form: ingredient.form,
      skuId: ingredient.skuId ?? null,
      requiredTotal: copy(line.requiredTotal),
      assignedFromStock: copy(line.assignedFromStock),
      knownShortage: copy(line.shortage),
      unknownStock: line.unknownStock,
      exactNeeded: null,
      consumers: [...line.consumers],
      buyQuantity: null,
      packCount: null,
      expectedSurplus: null,
      status: 'unresolved-pack',
    };
    const unresolved = (status: 'unresolved-pack' | 'unresolved-precision', reason: string): PurchasePlanLine =>
      ({ ...result, status, reason });
    // A known-stock gap is not a final shopping quantity while any safe lot is unknown.
    if (line.unknownStock) return { ...result, status: 'unresolved-stock',
      reason: 'Stock quantity remains unknown; confirm it before any pack calculation' };
    result.exactNeeded = copy(line.purchaseQuantity!);
    if (normalizedShortage.value === 0) {
      const zero = { value: 0, unit: normalizedShortage.unit };
      return { ...result, buyQuantity: copy(zero), packCount: 0,
        expectedSurplus: copy(zero), status: 'none-needed' };
    }
    const found = offers.get(line.ingredientId) ?? [];
    if (found.length !== 1)
      return unresolved('unresolved-pack', found.length ? 'Ambiguous competing pack offers' : 'No reviewed synthetic pack offer');
    const offer = found[0];
    if (!nonblank(ingredient.skuId) || !nonblank(offer.skuId) ||
        ingredient.skuId !== offer.skuId || ingredient.form !== offer.form)
      return unresolved('unresolved-pack', 'Exact canonical purchased form and SKU must match');
    if (offer.retailUnit !== 'pack' || !nonblank(offer.sourceId) || !sources.has(offer.sourceId) ||
        !nonblank(offer.labelEvidenceRef) || !nonblank(offer.reviewedBy) || !validDay(offer.reviewedAt))
      return unresolved('unresolved-pack', 'Pack source, label reference or review metadata is unresolved');
    if (!offer.packContent || !Number.isFinite(offer.packContent.value) || offer.packContent.value <= 0)
      return unresolved('unresolved-pack', 'Pack content must be finite and strictly positive');
    if (line.shortage.unit === 'pack' || offer.packContent.unit === 'pack')
      return unresolved('unresolved-pack', 'Pack-of-packs conversion is unsupported');
    let needed: Quantity;
    let packed: Quantity;
    try {
      needed = normalizeQuantity(line.purchaseQuantity!);
      packed = normalizeQuantity(offer.packContent);
    } catch {
      return unresolved('unresolved-pack', 'Unsupported pack unit or quantity');
    }
    if (needed.unit !== packed.unit)
      return unresolved('unresolved-pack', 'Pack and needed quantity have incompatible dimensions');
    const n = needed.value;
    const p = packed.value;
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(p) || p <= 0 || n <= 0)
      return unresolved('unresolved-precision', 'Fractional, invalid or unsafe-base-unit precision');
    const count = Math.floor((n - 1) / p) + 1;
    // All output values must be exactly representable as safe integers; never silently underbuy.
    if (!Number.isSafeInteger(count) || count > Math.floor(Number.MAX_SAFE_INTEGER / p))
      return unresolved('unresolved-precision', 'Pack count or buying amount would overflow');
    const buy = count * p;
    const surplus = buy - n;
    if (!Number.isSafeInteger(buy) || !Number.isSafeInteger(surplus) || surplus < 0 ||
        buy < n || (count - 1) * p >= n)
      return unresolved('unresolved-precision', 'Cannot prove integer rounding and conservation');
    return { ...result, packCount: count, buyQuantity: { value: buy, unit: needed.unit },
      expectedSurplus: { value: surplus, unit: needed.unit }, status: 'pack-rounded' };
  });
  return { ok: true, value: { snapshotId: allocation.snapshotId, lines, warnings }, errors: [] };
}
