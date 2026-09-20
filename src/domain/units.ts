import type { Quantity, Unit } from './types';

export type QuantityErrorCode =
  'INVALID_UNIT' | 'INVALID_QUANTITY' | 'INVALID_FACTOR' | 'INCOMPATIBLE_UNITS' | 'OVERFLOW';

export class QuantityOperationError extends Error {
  constructor(public readonly code: QuantityErrorCode, message: string) {
    super(message);
    this.name = 'QuantityOperationError';
  }
}

const units: Record<Unit, { dimension: 'mass' | 'volume' | 'piece' | 'pack'; baseUnit: Unit; multiplier: number }> = {
  g: { dimension: 'mass', baseUnit: 'g', multiplier: 1 },
  kg: { dimension: 'mass', baseUnit: 'g', multiplier: 1000 },
  ml: { dimension: 'volume', baseUnit: 'ml', multiplier: 1 },
  l: { dimension: 'volume', baseUnit: 'ml', multiplier: 1000 },
  piece: { dimension: 'piece', baseUnit: 'piece', multiplier: 1 },
  pack: { dimension: 'pack', baseUnit: 'pack', multiplier: 1 },
};

function describeUnit(unit: unknown): (typeof units)[Unit] {
  if (typeof unit !== 'string' || !Object.hasOwn(units, unit))
    throw new QuantityOperationError('INVALID_UNIT', `Unsupported quantity unit: ${String(unit)}`);
  return units[unit as Unit];
}

function checkedValue(value: number): number {
  if (!Number.isFinite(value))
    throw new QuantityOperationError('OVERFLOW', 'Quantity arithmetic exceeds finite numeric range');
  return value;
}

function inspectQuantity(quantity: Quantity): (typeof units)[Unit] {
  if (quantity === null || typeof quantity !== 'object' ||
      !Number.isFinite(quantity.value) || quantity.value < 0)
    throw new QuantityOperationError('INVALID_QUANTITY', 'A finite, nonnegative quantity is required');
  return describeUnit(quantity.unit);
}

/** Normalize mass to grams and volume to millilitres; piece and pack retain their own units. */
export function normalizeQuantity(quantity: Quantity): Quantity {
  const meta = inspectQuantity(quantity);
  return { value: checkedValue(quantity.value * meta.multiplier), unit: meta.baseUnit };
}

/** Only within-dimension conversion is supported; no density, food-form or pack-size guesses. */
export function convertQuantity(quantity: Quantity, target: Unit): Quantity {
  const from = inspectQuantity(quantity);
  const to = describeUnit(target);
  if (from.dimension !== to.dimension)
    throw new QuantityOperationError('INCOMPATIBLE_UNITS', `Incompatible quantity units: ${quantity.unit} and ${target}`);
  const base = checkedValue(quantity.value * from.multiplier);
  return { value: checkedValue(base / to.multiplier), unit: target };
}

/** Add compatible quantities and return their shared base unit without rounding. */
export function addQuantities(a: Quantity, b: Quantity): Quantity {
  const left = normalizeQuantity(a);
  const right = normalizeQuantity(b);
  if (left.unit !== right.unit)
    throw new QuantityOperationError('INCOMPATIBLE_UNITS', `Incompatible quantity units: ${a.unit} and ${b.unit}`);
  return { value: checkedValue(left.value + right.value), unit: left.unit };
}

/** Nonnegative finite scaling, retaining the original unit and never mutating the input. */
export function multiplyQuantity(quantity: Quantity, factor: number): Quantity {
  inspectQuantity(quantity);
  if (!Number.isFinite(factor) || factor < 0)
    throw new QuantityOperationError('INVALID_FACTOR', 'A finite, nonnegative scaling factor is required');
  return { value: checkedValue(quantity.value * factor), unit: quantity.unit };
}
