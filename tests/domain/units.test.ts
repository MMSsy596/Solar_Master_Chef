import { describe, expect, it } from 'vitest';
import { addQuantities, convertQuantity, multiplyQuantity, normalizeQuantity, QuantityOperationError } from '../../src/domain/units';
import type { Quantity, Unit } from '../../src/domain/types';

describe('T05 quantity operations — Q09/Q27', () => {
  it('converts exactly defined g/kg and ml/l in both directions', () => {
    expect(convertQuantity({ value: 1, unit: 'kg' }, 'g')).toEqual({ value: 1000, unit: 'g' });
    expect(convertQuantity({ value: 1000, unit: 'g' }, 'kg')).toEqual({ value: 1, unit: 'kg' });
    expect(convertQuantity({ value: 1, unit: 'l' }, 'ml')).toEqual({ value: 1000, unit: 'ml' });
    expect(convertQuantity({ value: 1000, unit: 'ml' }, 'l')).toEqual({ value: 1, unit: 'l' });
    expect(normalizeQuantity({ value: 1.5, unit: 'kg' })).toEqual({ value: 1500, unit: 'g' });
    expect(normalizeQuantity({ value: 2, unit: 'l' })).toEqual({ value: 2000, unit: 'ml' });
    expect(normalizeQuantity({ value: 2, unit: 'pack' })).toEqual({ value: 2, unit: 'pack' });
  });

  it('fails closed on mass/volume, piece/pack and unsupported runtime units', () => {
    for (const to of ['ml', 'piece', 'pack'] as Unit[]) {
      expect(() => convertQuantity({ value: 100, unit: 'g' }, to)).toThrow(QuantityOperationError);
    }
    expect(() => convertQuantity({ value: 1, unit: 'piece' }, 'g')).toThrow(/incompatible/i);
    expect(() => convertQuantity({ value: 1, unit: 'pack' }, 'piece')).toThrow(/incompatible/i);
    expect(() => convertQuantity({ value: 1, unit: 'spoon' } as unknown as Quantity, 'g')).toThrow(QuantityOperationError);
  });

  it('adds only compatible dimensions without modifying inputs', () => {
    const a: Quantity = Object.freeze({ value: 1, unit: 'kg' });
    const b: Quantity = Object.freeze({ value: 200, unit: 'g' });
    expect(addQuantities(a, b)).toEqual({ value: 1200, unit: 'g' });
    expect(addQuantities({ value: 1, unit: 'piece' }, { value: 2, unit: 'piece' })).toEqual({ value: 3, unit: 'piece' });
    expect(() => addQuantities(a, { value: 200, unit: 'ml' })).toThrow(QuantityOperationError);
    expect(a).toEqual({ value: 1, unit: 'kg' });
    expect(b).toEqual({ value: 200, unit: 'g' });
  });

  it('multiplies without early rounding and rejects invalid factors and overflow', () => {
    expect(multiplyQuantity({ value: 0.25, unit: 'kg' }, 1.25)).toEqual({ value: 0.3125, unit: 'kg' });
    for (const factor of [-1, NaN, Infinity, -Infinity]) {
      expect(() => multiplyQuantity({ value: 1, unit: 'g' }, factor)).toThrow(QuantityOperationError);
    }
    expect(() => multiplyQuantity({ value: Number.MAX_VALUE, unit: 'g' }, 2)).toThrow(QuantityOperationError);
  });

  it('rejects NaN, negative and infinite quantities, including bad additions', () => {
    for (const value of [-1, NaN, Infinity, -Infinity]) {
      expect(() => normalizeQuantity({ value, unit: 'g' })).toThrow(QuantityOperationError);
    }
    expect(() => addQuantities({ value: Number.MAX_VALUE, unit: 'g' }, { value: Number.MAX_VALUE, unit: 'g' })).toThrow(QuantityOperationError);
  });

  it('uses normal floating-point tolerance without claiming decimal exactness', () => {
    const original: Quantity = { value: 0.125, unit: 'kg' };
    expect(convertQuantity(convertQuantity(original, 'g'), 'kg').value).toBeCloseTo(original.value, 12);
    expect(addQuantities({ value: 0.1, unit: 'g' }, { value: 0.2, unit: 'g' }).value).toBeCloseTo(0.3, 12);
  });
});
