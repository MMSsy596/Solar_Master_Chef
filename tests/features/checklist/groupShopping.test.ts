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
    items: [
      {
        ingredientId: 'fixture-pork',
        nameVi: 'Thịt heo nạc',
        quantityValue: 500,
        quantityUnit: 'g',
        unknownStock: false,
      },
    ],
  };

  it('đóng gói và giải nén chính xác payload chia sẻ danh sách mua sắm kèm items snapshot', () => {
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
    expect(decoded?.items).toHaveLength(1);
    expect(decoded?.items?.[0].nameVi).toBe('Thịt heo nạc');
  });

  it('xử lý an toàn khi payload không hợp lệ hoặc bị hỏng', () => {
    expect(decodeShoppingSharePayload('')).toBeNull();
    expect(decodeShoppingSharePayload('invalid-base-64!@#$')).toBeNull();
    expect(decodeShoppingSharePayload(btoa('{"version": 999}'))).toBeNull();
    expect(decodeShoppingSharePayload(btoa(JSON.stringify({ notPayload: true })))).toBeNull();
  });

  it('từ chối payload có dấu hiệu tấn công Prototype Pollution (__proto__, constructor)', () => {
    const maliciousJson = '{"version":1,"asOfDate":"2026-09-22","members":["Nam"],"assignments":{},"completedIds":[],"__proto__":{"polluted":true}}';
    const utf8Bytes = new TextEncoder().encode(maliciousJson);
    let binary = '';
    for (let i = 0; i < utf8Bytes.byteLength; i++) {
      binary += String.fromCharCode(utf8Bytes[i]);
    }
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    expect(decodeShoppingSharePayload(encoded)).toBeNull();
  });

  it('từ chối payload có kích thước vượt quá giới hạn 32KB', () => {
    const hugeEncoded = 'A'.repeat(32769);
    expect(decodeShoppingSharePayload(hugeEncoded)).toBeNull();
  });

  it('từ chối payload có định dạng ngày sai quy cách', () => {
    const badDatePayload = { ...samplePayload, asOfDate: '22-09-2026' };
    const encoded = encodeShoppingSharePayload(badDatePayload);
    expect(decodeShoppingSharePayload(encoded)).toBeNull();
  });
});
