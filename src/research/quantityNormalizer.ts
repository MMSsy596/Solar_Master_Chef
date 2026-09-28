import type { Unit } from '../domain/types.ts';

export interface NormalizedQuantityResult {
  ok: boolean;
  value: number | null;
  unit: Unit | null;
  basis?: string;
  error?: string;
}

const UNIT_SYNONYMS: Record<string, Unit | 'tsp' | 'tbsp'> = {
  // Mass
  g: 'g',
  gram: 'g',
  gam: 'g',
  kg: 'kg',
  kilogram: 'kg',
  kí: 'kg',
  ký: 'kg',

  // Volume
  ml: 'ml',
  mililit: 'ml',
  l: 'l',
  lit: 'l',
  lít: 'l',

  // Spoons (ADR-009 defines standard metric volumes)
  tsp: 'tsp',
  'thìa cà phê': 'tsp',
  'muỗng cà phê': 'tsp',
  'mcf': 'tsp',
  tbsp: 'tbsp',
  'thìa canh': 'tbsp',
  'muỗng canh': 'tbsp',
  'mc': 'tbsp',

  // Piece
  piece: 'piece',
  quả: 'piece',
  trái: 'piece',
  củ: 'piece',
  nhánh: 'piece',
  tép: 'piece',
  tai: 'piece',
  cái: 'piece',

  // Pack
  pack: 'pack',
  gói: 'pack',
  hộp: 'pack',
  túi: 'pack',
};

/**
 * Parses raw quantity text and unit, converting within same dimension deterministically according to ADR-009.
 * Cross-dimension conversion (e.g. tsp -> g, piece -> g) is strictly blocked without verified density/yield evidence.
 */
export function normalizeQuantity(rawValue: string | number | null, rawUnit: string | null): NormalizedQuantityResult {
  if (rawValue === null || rawValue === undefined || rawValue === '') {
    return { ok: false, value: null, unit: null, error: 'Thiếu giá trị định lượng' };
  }

  let numVal: number;
  if (typeof rawValue === 'number') {
    numVal = rawValue;
  } else {
    // Clean string, e.g. "2.5", "2,5", "1/2"
    const cleaned = rawValue.trim().replace(',', '.');
    if (cleaned.includes('/')) {
      const parts = cleaned.split('/');
      if (parts.length === 2 && !Number.isNaN(Number(parts[0])) && !Number.isNaN(Number(parts[1])) && Number(parts[1]) !== 0) {
        numVal = Number(parts[0]) / Number(parts[1]);
      } else {
        return { ok: false, value: null, unit: null, error: `Giá trị định lượng không hợp lệ: '${rawValue}'` };
      }
    } else {
      numVal = Number(cleaned);
    }
  }

  if (Number.isNaN(numVal) || !Number.isFinite(numVal) || numVal < 0) {
    return { ok: false, value: null, unit: null, error: `Giá trị định lượng không hợp lệ: '${rawValue}'` };
  }

  if (!rawUnit || !rawUnit.trim()) {
    // If unit is absent, piece is not assumed automatically unless explicit
    return { ok: false, value: numVal, unit: null, error: 'Thiếu đơn vị định lượng' };
  }

  const normUnitKey = rawUnit.trim().toLowerCase();
  const recognized = UNIT_SYNONYMS[normUnitKey];

  if (!recognized) {
    return { ok: false, value: numVal, unit: null, error: `Đơn vị không nhận dạng được: '${rawUnit}'` };
  }

  // Handle spoons via ADR-009
  if (recognized === 'tsp') {
    return {
      ok: true,
      value: numVal * 5,
      unit: 'ml',
      basis: 'ADR-009: 1 tsp (thìa cà phê) = 5 ml',
    };
  }

  if (recognized === 'tbsp') {
    return {
      ok: true,
      value: numVal * 15,
      unit: 'ml',
      basis: 'ADR-009: 1 tbsp (thìa canh) = 15 ml',
    };
  }

  // Dimension conversions
  if (recognized === 'kg') {
    return {
      ok: true,
      value: numVal * 1000,
      unit: 'g',
      basis: '1 kg = 1000 g',
    };
  }

  if (recognized === 'l') {
    return {
      ok: true,
      value: numVal * 1000,
      unit: 'ml',
      basis: '1 l = 1000 ml',
    };
  }

  return {
    ok: true,
    value: numVal,
    unit: recognized,
  };
}

/**
 * Validates whether a target unit conversion is permitted without density or yield evidence.
 * R15: tsp -> g is blocked.
 * R17: piece -> g is blocked.
 */
export function isConversionPermitted(fromUnit: string, toUnit: Unit): { permitted: boolean; reason?: string } {
  const normFrom = fromUnit.trim().toLowerCase();
  const recognizedFrom = UNIT_SYNONYMS[normFrom];

  if (!recognizedFrom) {
    return { permitted: false, reason: `Đơn vị nguồn không nhận dạng: '${fromUnit}'` };
  }

  // Spoon -> mass conversion blocked (R15)
  if ((recognizedFrom === 'tsp' || recognizedFrom === 'tbsp' || recognizedFrom === 'ml' || recognizedFrom === 'l') && (toUnit === 'g' || toUnit === 'kg')) {
    return {
      permitted: false,
      reason: `Chặn quy đổi thể tích ('${fromUnit}') sang khối lượng ('${toUnit}') khi thiếu khối lượng riêng/bằng chứng tỷ trọng thực tế.`,
    };
  }

  // Count/piece -> mass conversion blocked (R17)
  if ((recognizedFrom === 'piece' || recognizedFrom === 'pack') && (toUnit === 'g' || toUnit === 'kg' || toUnit === 'ml' || toUnit === 'l')) {
    return {
      permitted: false,
      reason: `Chặn quy đổi đơn vị đếm ('${fromUnit}') sang '${toUnit}' khi thiếu bằng chứng trọng lượng trung bình hoặc SKU đã kiểm định.`,
    };
  }

  return { permitted: true };
}
