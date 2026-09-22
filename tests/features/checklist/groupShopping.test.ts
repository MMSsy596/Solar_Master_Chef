import { describe, it, expect } from 'vitest';
import {
  encodeShoppingSharePayload,
  decodeShoppingSharePayload,
  type ShoppingSharePayload,
} from '../../../src/features/checklist/groupShopping';

describe('Group Shopping - Share & Assignment Helper', () => {
  const samplePayload: ShoppingSharePayload = {
    version: 1,
    title: 'Đi chợ cuối tuần',
    asOfDate: '2026-09-22',
    members: ['Nam', 'Linh'],
    assignments: {
      'fixture-pork': 'Nam',
      'fixture-veggie': 'Linh',
    },
    completedIds: ['fixture-pork'],
  };

  it('mã hóa và giải mã chính xác payload chia sẻ danh sách mua sắm', () => {
    const encoded = encodeShoppingSharePayload(samplePayload);
    expect(typeof encoded).toBe('string');
    expect(encoded.length).toBeGreaterThan(10);

    const decoded = decodeShoppingSharePayload(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.version).toBe(1);
    expect(decoded?.title).toBe('Đi chợ cuối tuần');
    expect(decoded?.members).toEqual(['Nam', 'Linh']);
    expect(decoded?.assignments['fixture-pork']).toBe('Nam');
    expect(decoded?.completedIds).toContain('fixture-pork');
  });

  it('xử lý an toàn khi payload không hợp lệ hoặc bị hỏng', () => {
    expect(decodeShoppingSharePayload('')).toBeNull();
    expect(decodeShoppingSharePayload('invalid-base-64!@#$')).toBeNull();
    expect(decodeShoppingSharePayload(btoa('{"version": 999}'))).toBeNull();
    expect(decodeShoppingSharePayload(btoa(JSON.stringify({ notPayload: true })))).toBeNull();
  });
});
