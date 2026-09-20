import Ajv from 'ajv';
import type { ValidateFunction } from 'ajv';
import contractSchema from '../../schemas/contract.schema.json' with { type: 'json' };
import ingredientSchema from '../../schemas/ingredient.schema.json' with { type: 'json' };
import recipeSchema from '../../schemas/recipe.schema.json' with { type: 'json' };
import sourceSchema from '../../schemas/source.schema.json' with { type: 'json' };
import selectionSchema from '../../schemas/menu-selection.schema.json' with { type: 'json' };
import lotSchema from '../../schemas/inventory-lot.schema.json' with { type: 'json' };
import allocationSchema from '../../schemas/allocation-result.schema.json' with { type: 'json' };
import shoppingSchema from '../../schemas/shopping-list.schema.json' with { type: 'json' };
import type {
  AllocationResult, ContractBundle, Ingredient, InventoryLot, MenuSelection, Quantity,
  QuantitySummary, Recipe, ShoppingList, Source, Unit, ValidationResult,
} from './types.ts';

const ajv = new Ajv({ allErrors: true, strict: false, validateFormats: false });
for (const schema of [contractSchema, ingredientSchema, recipeSchema, sourceSchema,
  selectionSchema, lotSchema, allocationSchema, shoppingSchema]) ajv.addSchema(schema);
const validator = (name: string): ValidateFunction => {
  const found = ajv.getSchema(`https://solar-master-chef.invalid/schemas/${name}.schema.json`);
  if (!found) throw new Error(`Schema registration failed: ${name}`);
  return found;
};
const schemas = {
  ingredient: validator('ingredient'), recipe: validator('recipe'), source: validator('source'),
  selection: validator('menu-selection'), lot: validator('inventory-lot'),
  allocation: validator('allocation-result'), shopping: validator('shopping-list'),
};

const failed = <T>(errors: string[]): ValidationResult<T> => ({ ok: false, errors });
const finished = <T>(value: T, errors: string[]): ValidationResult<T> =>
  errors.length ? failed<T>(errors) : { ok: true, value, errors: [] };
const structural = <T>(name: keyof typeof schemas, input: unknown): ValidationResult<T> => {
  const check = schemas[name];
  if (check(input)) return { ok: true, value: input as T, errors: [] };
  return failed((check.errors ?? []).map(e => `${name}${e.instancePath}: ${e.message ?? 'invalid'}`));
};
const normalized = (text: string): string => text.normalize('NFC').trim().toLocaleLowerCase('vi');
const finite = (n: number): boolean => Number.isFinite(n);
const dateValid = (date: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
  new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;
const same = (a: number, b: number): boolean => Math.abs(a - b) <= 1e-8 * Math.max(1, Math.abs(a), Math.abs(b));
const dimension = (unit: Unit): string =>
  unit === 'g' || unit === 'kg' ? 'mass' : unit === 'ml' || unit === 'l' ? 'volume' : unit;

// Cross-dimension conversions need a separately sourced and reviewed factor, which v1 does not contain.
export function unitsCompatible(a: Unit, b: Unit): boolean { return dimension(a) === dimension(b); }
function amount(quantity: Quantity, unit: Unit, errors: string[], path: string): number {
  if (!finite(quantity.value) || quantity.value < 0) errors.push(`${path}: finite nonnegative quantity required`);
  if (!unitsCompatible(quantity.unit, unit)) errors.push(`${path}: incompatible units ${quantity.unit}/${unit}`);
  return quantity.value * (quantity.unit === 'kg' || quantity.unit === 'l' ? 1000 : 1);
}

export function assertSchemaVersion(input: unknown): asserts input is { schemaVersion: 1 } {
  if (input === null || typeof input !== 'object' || Array.isArray(input) ||
      !('schemaVersion' in input) || input.schemaVersion !== 1) {
    throw new Error('Unsupported or missing schema version; explicit migration required');
  }
}

export function validateSource(input: unknown): ValidationResult<Source> {
  const parsed = structural<Source>('source', input);
  if (!parsed.ok) return parsed;
  const s = parsed.value;
  const errors: string[] = [];
  if (!s.title.trim()) errors.push('source: title is empty');
  if (s.accessedAt && !dateValid(s.accessedAt)) errors.push('source: invalid accessedAt date');
  if (['permission-granted', 'open-license', 'public-domain'].includes(s.rightsStatus) &&
      !s.rightsEvidence?.trim()) errors.push('source: evidence required for asserted reuse rights');
  return finished(s, errors);
}

export function validateIngredient(input: unknown): ValidationResult<Ingredient> {
  const parsed = structural<Ingredient>('ingredient', input);
  if (!parsed.ok) return parsed;
  const i = parsed.value;
  const errors: string[] = [];
  if (!i.nameVi.trim()) errors.push(`ingredient ${i.id}: empty name`);
  const names = [i.nameVi, ...i.aliases].map(normalized);
  if (names.some(n => !n) || new Set(names).size !== names.length)
    errors.push(`ingredient ${i.id}: duplicate/empty alias or canonical name`);
  if (!i.allowedUnits.includes(i.defaultUnit)) errors.push(`ingredient ${i.id}: defaultUnit not allowed`);
  if (i.allowedUnits.some(u => !unitsCompatible(u, i.defaultUnit)))
    errors.push(`ingredient ${i.id}: allowedUnits span incompatible dimensions`);
  if (!i.form.trim() || (i.skuId !== undefined && !i.skuId.trim()))
    errors.push(`ingredient ${i.id}: form and declared SKU must be nonblank`);
  if (i.edibleYield.kind === 'known') {
    if (!finite(i.edibleYield.value) || i.edibleYield.value <= 0 || i.edibleYield.value > 1)
      errors.push(`ingredient ${i.id}: known yield outside (0,1]`);
    if (!i.edibleYield.sourceIds.length) errors.push(`ingredient ${i.id}: known yield requires source`);
    const basis = i.edibleYield.basis;
    if (basis.fromForm !== i.form || !basis.fromForm.trim() || !basis.toForm.trim() ||
        !basis.method.trim())
      errors.push(`ingredient ${i.id}: yield basis must match purchased form and specify destination/method`);
  }
  if (i.allergenStatus === 'known') {
    const evidence = i.allergenEvidence;
    if (!evidence?.sourceIds.length || !evidence.reviewedBy.trim() || !dateValid(evidence.reviewedAt))
      errors.push(`ingredient ${i.id}: known allergen status requires reviewed source evidence`);
  } else if (i.allergenEvidence !== undefined)
    errors.push(`ingredient ${i.id}: unknown allergen status cannot claim reviewed evidence`);
  if (i.allergenClearance) {
    const clearance = i.allergenClearance;
    if (i.allergenStatus !== 'known' || !i.skuId?.trim() ||
        !clearance.assessedAllergenTags.length || !clearance.sourceIds.length ||
        !clearance.reviewedBy.trim() || !dateValid(clearance.reviewedAt) ||
        clearance.scope.ingredientId !== i.id || clearance.scope.form !== i.form ||
        clearance.scope.skuId !== i.skuId)
      errors.push(`ingredient ${i.id}: allergen clearance requires reviewed per-tag evidence and exact ingredient/form/SKU scope`);
  }
  return finished(i, errors);
}

function checkStepGraph(recipe: Recipe, errors: string[]): void {
  const byId = new Map(recipe.steps.map(step => [step.id, step]));
  if (byId.size !== recipe.steps.length) errors.push(`recipe ${recipe.id}: duplicate step ID`);
  const visits = new Map<string, number>();
  const visit = (id: string): void => {
    if (visits.get(id) === 1) { errors.push(`recipe ${recipe.id}: cooking step cycle at ${id}`); return; }
    if (visits.get(id) === 2) return;
    const step = byId.get(id);
    if (!step) { errors.push(`recipe ${recipe.id}: unknown step dependency ${id}`); return; }
    visits.set(id, 1);
    for (const dependency of step.dependsOn) visit(dependency);
    visits.set(id, 2);
  };
  for (const step of recipe.steps) visit(step.id);
}

export function validateRecipe(input: unknown): ValidationResult<Recipe> {
  const parsed = structural<Recipe>('recipe', input);
  if (!parsed.ok) return parsed;
  const r = parsed.value;
  const errors: string[] = [];
  if (!(r.minServings <= r.baseServings && r.baseServings <= r.maxServings))
    errors.push(`recipe ${r.id}: servings outside declared range`);
  if (![r.prepMinutes, r.cookMinutes].every(finite)) errors.push(`recipe ${r.id}: non-finite duration`);
  for (const line of r.ingredients) {
    if (!finite(line.quantity.value) || line.quantity.value <= 0)
      errors.push(`recipe ${r.id}: ingredient must have finite positive quantity`);
    if (line.role === 'seasoning' && line.scaling !== 'review')
      errors.push(`recipe ${r.id}: seasoning scaling must require review`);
  }
  for (const step of r.steps) {
    if (!step.titleVi.trim() || !finite(step.activeMinutes) ||
      (step.passiveMinutes !== undefined && !finite(step.passiveMinutes)))
      errors.push(`recipe ${r.id}: invalid step details`);
    if (step.instructionVi !== undefined && !step.instructionVi.trim())
      errors.push(`recipe ${r.id}: empty step instruction ${step.id}`);
    for (const used of step.ingredientsUsed ?? []) {
      if (!r.ingredients.some(i => i.ingredientId === used)) errors.push(`recipe ${r.id}: step references unknown ingredient ${used}`);
    }
  }
  checkStepGraph(r, errors);
  if (r.reviewedAt !== null && !dateValid(r.reviewedAt)) errors.push(`recipe ${r.id}: invalid reviewedAt`);
  if (r.safetyReview && (!r.safetyReview.reviewedBy.trim() || !dateValid(r.safetyReview.reviewedAt)))
    errors.push(`recipe ${r.id}: invalid safety review`);
  if (r.nutrition.status !== 'unknown' && !r.nutrition.sourceIds?.length)
    errors.push(`recipe ${r.id}: nutrition claims require source`);
  if (r.status === 'verified' || r.status === 'published') {
    if (!r.sourceIds.length) errors.push(`recipe ${r.id}: verified recipe requires source`);
    if (!r.reviewedBy?.trim() || !r.reviewedAt) errors.push(`recipe ${r.id}: verified recipe requires reviewer/date`);
    if (!r.safetyReview) errors.push(`recipe ${r.id}: verified recipe requires safety review`);
    for (const step of r.steps) {
      const text = step.instructionVi?.trim();
      if (!text || text.length < 20 || normalized(text) === normalized(step.titleVi))
        errors.push(`recipe ${r.id}: verified step ${step.id} needs substantive instructionVi; editorial review still required`);
    }
  }
  return finished(r, errors);
}

export function validateInventoryLot(input: unknown): ValidationResult<InventoryLot> {
  const parsed = structural<InventoryLot>('lot', input);
  if (!parsed.ok) return parsed;
  const lot = parsed.value;
  const errors: string[] = [];
  if (lot.stock.kind === 'known' && (!finite(lot.stock.quantity.value) || lot.stock.quantity.value < 0))
    errors.push(`lot ${lot.id}: finite nonnegative stock required`);
  if (lot.expiryDate && !dateValid(lot.expiryDate)) errors.push(`lot ${lot.id}: invalid expiry date`);
  return finished(lot, errors);
}

export function validateMenuSelections(input: unknown): ValidationResult<MenuSelection[]> {
  if (!Array.isArray(input)) return failed(['selections: array required']);
  const values: MenuSelection[] = [];
  const errors: string[] = [];
  const ids = new Set<string>();
  input.forEach((raw: unknown, index: number) => {
    const parsed = structural<MenuSelection>('selection', raw);
    if (!parsed.ok) { errors.push(...parsed.errors.map(e => `selections[${index}]: ${e}`)); return; }
    const s = parsed.value;
    if (ids.has(s.selectionId)) errors.push(`duplicate selectionId ${s.selectionId}`);
    ids.add(s.selectionId);
    values.push(s);
    for (const q of Object.values(s.overrides ?? {})) if (!finite(q.value) || q.value <= 0)
      errors.push(`selection ${s.selectionId}: override must be finite positive`);
  });
  return finished(values, errors);
}

function checkSummary(line: QuantitySummary, path: string, errors: string[]): void {
  const expected = line.requiredTotal.unit;
  const required = amount(line.requiredTotal, expected, errors, `${path}.requiredTotal`);
  const allocated = amount(line.assignedFromStock, expected, errors, `${path}.assignedFromStock`);
  const shortage = amount(line.shortage, expected, errors, `${path}.shortage`);
  if (!same(required, allocated + shortage)) errors.push(`${path}: requiredTotal must equal assignedFromStock + shortage`);
  if (line.unknownStock && line.purchaseQuantity !== null)
    errors.push(`${path}: unknownStock requires purchaseQuantity=null; final purchase not known`);
  if (!line.unknownStock && line.purchaseQuantity === null)
    errors.push(`${path}: known shortage requires numeric purchaseQuantity`);
  if (line.purchaseQuantity !== null) {
    const purchase = amount(line.purchaseQuantity, expected, errors, `${path}.purchaseQuantity`);
    if (!same(purchase, shortage))
      errors.push(`${path}: v1 purchaseQuantity must equal exact shortage; package rounding needs reviewed provenance`);
  }
}

export function validateShoppingList(input: unknown): ValidationResult<ShoppingList> {
  const parsed = structural<ShoppingList>('shopping', input);
  if (!parsed.ok) return parsed;
  const list = parsed.value;
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const line of list.lines) {
    if (ids.has(line.ingredientId)) errors.push(`shopping: duplicate ingredient ${line.ingredientId}`);
    ids.add(line.ingredientId);
    checkSummary(line, `shopping ${line.ingredientId}`, errors);
    if (!line.consumers.length) errors.push(`shopping ${line.ingredientId}: consumers required`);
  }
  return finished(list, errors);
}

export function validateAllocationResult(input: unknown): ValidationResult<AllocationResult> {
  const parsed = structural<AllocationResult>('allocation', input);
  if (!parsed.ok) return parsed;
  const result = parsed.value;
  const errors: string[] = [];
  const shopping = validateShoppingList(result.shopping);
  if (!shopping.ok) errors.push(...shopping.errors);
  if (result.snapshotId !== result.shopping.snapshotId) errors.push('allocation: shopping snapshotId mismatch');
  const originals = new Map<string, InventoryLot>();
  const remaining = new Map<string, InventoryLot>();
  for (const lot of result.inventorySnapshot) {
    const checked = validateInventoryLot(lot);
    if (!checked.ok) errors.push(...checked.errors);
    if (originals.has(lot.id)) errors.push(`allocation: duplicate snapshot lot ${lot.id}`);
    originals.set(lot.id, lot);
  }
  for (const lot of result.remaining) {
    const checked = validateInventoryLot(lot);
    if (!checked.ok) errors.push(...checked.errors);
    if (remaining.has(lot.id)) errors.push(`allocation: duplicate remaining lot ${lot.id}`);
    remaining.set(lot.id, lot);
  }
  const allocatedByLot = new Map<string, number>();
  const totals = new Map<string, { unit: Unit; required: number; assigned: number; shortage: number; unknown: boolean; consumers: Set<string> }>();
  const selectionIds = new Set<string>();
  for (const dish of result.perDish) {
    if (selectionIds.has(dish.selectionId)) errors.push(`allocation: duplicate selectionId ${dish.selectionId}`);
    selectionIds.add(dish.selectionId);
    const ingredients = new Set<string>();
    for (const line of dish.lines) {
      const path = `allocation ${dish.selectionId}/${line.ingredientId}`;
      if (ingredients.has(line.ingredientId)) errors.push(`${path}: duplicate ingredient line`);
      ingredients.add(line.ingredientId);
      checkSummary(line, path, errors);
      if (line.consumers.length !== 1 || line.consumers[0] !== dish.selectionId)
        errors.push(`${path}: consumers must contain only current selectionId`);
      const unknown = result.inventorySnapshot.some(l => l.ingredientId === line.ingredientId && l.safetyStatus === 'safe' && l.stock.kind === 'unknown');
      if (line.unknownStock !== unknown) errors.push(`${path}: unknownStock differs from snapshot`);
      let assignedSum = 0;
      const assignmentIds = new Set<string>();
      for (const a of line.assignments) {
        if (assignmentIds.has(a.lotId)) errors.push(`${path}: repeated assignment lot ${a.lotId}`);
        assignmentIds.add(a.lotId);
        const lot = originals.get(a.lotId);
        if (!lot) { errors.push(`${path}: nonexistent lot ${a.lotId}`); continue; }
        if (lot.ingredientId !== line.ingredientId || lot.stock.kind !== 'known' || lot.safetyStatus !== 'safe') {
          errors.push(`${path}: cannot allocate mismatched, unknown or unsafe lot ${a.lotId}`); continue;
        }
        if (!unitsCompatible(a.quantity.unit, line.requiredTotal.unit)) {
          errors.push(`${path}: assignment unit incompatible with requirement`);
          continue;
        }
        const value = amount(a.quantity, lot.stock.quantity.unit, errors, `${path}.assignment`);
        assignedSum += value;
        allocatedByLot.set(a.lotId, (allocatedByLot.get(a.lotId) ?? 0) + value);
      }
      if (!same(assignedSum, amount(line.assignedFromStock, line.requiredTotal.unit, errors, `${path}.assigned`)))
        errors.push(`${path}: assignedFromStock differs from lot assignments`);
      const current = totals.get(line.ingredientId) ?? { unit: line.requiredTotal.unit, required: 0, assigned: 0, shortage: 0, unknown: false, consumers: new Set<string>() };
      current.required += amount(line.requiredTotal, current.unit, errors, `${path}.required`);
      current.assigned += amount(line.assignedFromStock, current.unit, errors, `${path}.assigned`);
      current.shortage += amount(line.shortage, current.unit, errors, `${path}.shortage`);
      current.unknown ||= line.unknownStock;
      current.consumers.add(dish.selectionId);
      totals.set(line.ingredientId, current);
    }
  }
  if (originals.size !== remaining.size) errors.push('allocation: remaining lot set differs from snapshot');
  for (const [id, lot] of originals) {
    const after = remaining.get(id);
    if (!after) { errors.push(`allocation: remaining missing lot ${id}`); continue; }
    if (lot.ingredientId !== after.ingredientId || lot.form !== after.form || lot.safetyStatus !== after.safetyStatus || lot.expiryDate !== after.expiryDate)
      errors.push(`allocation: mutated remaining lot identity ${id}`);
    const consumed = allocatedByLot.get(id) ?? 0;
    if (lot.stock.kind === 'unknown') {
      if (after.stock.kind !== 'unknown' || !same(consumed, 0)) errors.push(`allocation: unknown lot ${id} changed or assigned`);
    } else if (after.stock.kind !== 'known') errors.push(`allocation: known lot ${id} became unknown`);
    else {
      const original = amount(lot.stock.quantity, lot.stock.quantity.unit, errors, `${id}.original`);
      const left = amount(after.stock.quantity, lot.stock.quantity.unit, errors, `${id}.remaining`);
      if (consumed > original && !same(consumed, original)) errors.push(`allocation: lot ${id} overallocated`);
      if (!same(original, consumed + left)) errors.push(`allocation: lot ${id} fails conservation`);
    }
  }
  if (totals.size !== result.shopping.lines.length) errors.push('allocation: shopping line count differs from perDish');
  for (const line of result.shopping.lines) {
    const t = totals.get(line.ingredientId);
    if (!t) { errors.push(`allocation: unexpected shopping ingredient ${line.ingredientId}`); continue; }
    const prefix = `allocation shopping ${line.ingredientId}`;
    if (!same(t.required, amount(line.requiredTotal, t.unit, errors, `${prefix}.required`)) ||
        !same(t.assigned, amount(line.assignedFromStock, t.unit, errors, `${prefix}.assigned`)) ||
        !same(t.shortage, amount(line.shortage, t.unit, errors, `${prefix}.shortage`)))
      errors.push(`${prefix}: totals differ from perDish snapshot`);
    if (t.unknown !== line.unknownStock) errors.push(`${prefix}: unknownStock mismatch`);
    if (line.consumers.length !== t.consumers.size || line.consumers.some(id => !t.consumers.has(id)))
      errors.push(`${prefix}: consumers mismatch`);
  }
  return finished(result, errors);
}

export function validateBundle(input: unknown): ValidationResult<ContractBundle> {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) return failed(['bundle: object required']);
  const record = input as Record<string, unknown>;
  const errors: string[] = [];
  const allowed = new Set(['ingredients', 'recipes', 'sources', 'selections', 'lots', 'allocation']);
  for (const key of Object.keys(record)) if (!allowed.has(key)) errors.push(`bundle: unexpected key ${key}`);
  for (const key of ['ingredients', 'recipes', 'sources', 'selections', 'lots'])
    if (!Array.isArray(record[key])) errors.push(`bundle: ${key} array required`);
  if (errors.length) return failed(errors);
  const ingredients: Ingredient[] = [], recipes: Recipe[] = [], sources: Source[] = [], lots: InventoryLot[] = [];
  const collect = <T>(name: string, values: unknown[], check: (value: unknown) => ValidationResult<T>, target: T[]): void => {
    values.forEach((value, index) => {
      const result = check(value);
      if (result.ok) target.push(result.value);
      else errors.push(...result.errors.map(e => `${name}[${index}]: ${e}`));
    });
  };
  collect('ingredients', record.ingredients as unknown[], validateIngredient, ingredients);
  collect('recipes', record.recipes as unknown[], validateRecipe, recipes);
  collect('sources', record.sources as unknown[], validateSource, sources);
  collect('lots', record.lots as unknown[], validateInventoryLot, lots);
  const selected = validateMenuSelections(record.selections);
  if (!selected.ok) errors.push(...selected.errors);
  const selections = selected.ok ? selected.value : [];
  if (record.allocation !== undefined) {
    const checked = validateAllocationResult(record.allocation);
    if (!checked.ok) errors.push(...checked.errors);
  }
  const uniques = <T extends { id: string }>(items: T[], label: string): void => {
    const ids = new Set<string>();
    for (const item of items) {
      if (ids.has(item.id)) errors.push(`${label}: duplicate ID ${item.id}`);
      ids.add(item.id);
    }
  };
  uniques(ingredients, 'ingredient'); uniques(recipes, 'recipe'); uniques(sources, 'source'); uniques(lots, 'lot');
  const names = new Map<string, string>();
  for (const i of ingredients) for (const text of [i.nameVi, ...i.aliases]) {
    const key = normalized(text);
    if (names.has(key)) errors.push(`ingredient alias/name collision: ${text} (${names.get(key)} and ${i.id})`);
    names.set(key, i.id);
  }
  const ingredientMap = new Map(ingredients.map(i => [i.id, i]));
  const sourceIds = new Set(sources.map(s => s.id));
  const recipeMap = new Map(recipes.map(r => [r.id, r]));
  for (const i of ingredients) {
    const linkedSources = [...i.sourceIds,
      ...(i.edibleYield.kind === 'known' ? i.edibleYield.sourceIds : []),
      ...(i.allergenEvidence?.sourceIds ?? []),
      ...(i.allergenClearance?.sourceIds ?? [])];
    for (const id of linkedSources) if (!sourceIds.has(id))
      errors.push(`ingredient ${i.id}: unresolved source ${id}`);
  }
  for (const r of recipes) {
    for (const id of [...r.sourceIds, ...(r.nutrition.sourceIds ?? [])])
      if (!sourceIds.has(id)) errors.push(`recipe ${r.id}: unresolved source ${id}`);
    for (const line of r.ingredients) {
      const i = ingredientMap.get(line.ingredientId);
      if (!i) { errors.push(`recipe ${r.id}: unresolved ingredient ${line.ingredientId}`); continue; }
      if (!i.allowedUnits.some(u => unitsCompatible(u, line.quantity.unit)))
        errors.push(`recipe ${r.id}: ingredient ${i.id} incompatible unit`);
    }
  }
  for (const l of lots) {
    const i = ingredientMap.get(l.ingredientId);
    if (!i) errors.push(`lot ${l.id}: unresolved ingredient ${l.ingredientId}`);
    else if (l.form !== i.form) errors.push(`lot ${l.id}: form does not match canonical ingredient ${i.id}; conversion is not supported in v1`);
    else if (l.stock.kind === 'known') {
      const stockUnit = l.stock.quantity.unit;
      if (!i.allowedUnits.some(u => unitsCompatible(u, stockUnit)))
        errors.push(`lot ${l.id}: unit incompatible with ingredient ${i.id}`);
    }
  }
  for (const s of selections) {
    const r = recipeMap.get(s.recipeId);
    if (!r) { errors.push(`selection ${s.selectionId}: missing recipe ${s.recipeId}`); continue; }
    if (s.servings < r.minServings || s.servings > r.maxServings)
      errors.push(`selection ${s.selectionId}: servings outside recipe range`);
    for (const [id, q] of Object.entries(s.overrides ?? {})) {
      const line = r.ingredients.find(i => i.ingredientId === id);
      if (!line) errors.push(`selection ${s.selectionId}: unknown override ${id}`);
      else if (!unitsCompatible(q.unit, line.quantity.unit)) errors.push(`selection ${s.selectionId}: override unit incompatible`);
    }
  }
  if (record.allocation !== undefined) {
    const checked = validateAllocationResult(record.allocation);
    if (checked.ok) {
      const sameLot = (a: InventoryLot, b: InventoryLot): boolean =>
        a.id === b.id && a.schemaVersion === b.schemaVersion &&
        a.ingredientId === b.ingredientId && a.form === b.form &&
        a.safetyStatus === b.safetyStatus && a.expiryDate === b.expiryDate &&
        a.stock.kind === b.stock.kind &&
        (a.stock.kind === 'unknown' || (b.stock.kind === 'known' &&
          a.stock.quantity.unit === b.stock.quantity.unit &&
          a.stock.quantity.value === b.stock.quantity.value));
      const originalById = new Map(checked.value.inventorySnapshot.map(l => [l.id, l]));
      if (originalById.size !== lots.length || lots.some(l => {
        const original = originalById.get(l.id);
        return !original || !sameLot(original, l);
      })) errors.push('bundle: allocation inventory snapshot differs from lots');
      const actual = new Set(selections.map(s => s.selectionId));
      const listed = new Set(checked.value.perDish.map(d => d.selectionId));
      if (actual.size !== listed.size || [...listed].some(id => !actual.has(id)))
        errors.push('bundle: allocation selection IDs differ from menu selections');
    }
  }
  return finished({ ingredients, recipes, sources, selections, lots,
    ...(record.allocation === undefined ? {} : { allocation: record.allocation as AllocationResult }) }, errors);
}

// A metadata-only exclusion gate, NOT a real-world cross-contact or label guarantee.
// Actual selected SKU must be supplied independently; missing identity always fails closed.
export function strictAllergySafe(
  recipeInput: unknown, ingredientInputs: unknown[], excludedTags: string[],
  selectedSkuByIngredient: Readonly<Record<string, string>> = {},
): boolean {
  if (!excludedTags.length) return true;
  const r = validateRecipe(recipeInput);
  if (!r.ok) return false;
  const ingredients = new Map<string, Ingredient>();
  for (const input of ingredientInputs) {
    const checked = validateIngredient(input);
    if (!checked.ok || ingredients.has(checked.value.id)) return false;
    ingredients.set(checked.value.id, checked.value);
  }
  const blocked = new Set(excludedTags.map(normalized));
  return r.value.ingredients.every(line => {
    const i = ingredients.get(line.ingredientId);
    if (!i || i.allergenStatus !== 'known' ||
        i.allergenTags.some(tag => blocked.has(normalized(tag)))) return false;
    const clearance = i.allergenClearance;
    if (!clearance || !i.skuId || selectedSkuByIngredient[i.id] !== i.skuId ||
        clearance.scope.ingredientId !== i.id || clearance.scope.form !== i.form ||
        clearance.scope.skuId !== i.skuId) return false;
    const covered = new Set(clearance.assessedAllergenTags.map(normalized));
    return [...blocked].every(tag => covered.has(tag));
  });
}
