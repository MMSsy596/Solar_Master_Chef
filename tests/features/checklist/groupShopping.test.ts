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

  it('cho phép chuỗi văn bản thông thường chứa từ constructor mà không bị false positive', () => {
    const textWithConstructor: ShoppingSharePayload = {
      ...samplePayload,
      title: 'Mua nguyên liệu cho constructor pattern',
    };
    const encoded = encodeShoppingSharePayload(textWithConstructor);
    const decoded = decodeShoppingSharePayload(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.title).toBe('Mua nguyên liệu cho constructor pattern');
  });

  it('từ chối key nguy hiểm constructor hoặc prototype trong object', () => {
    const maliciousJson =
      '{"version":1,"asOfDate":"2026-09-22","members":["Nam"],"assignments":{},"completedIds":[],"constructor":{"polluted":true}}';
    const utf8Bytes = new TextEncoder().encode(maliciousJson);
    let binary = '';
    for (let i = 0; i < utf8Bytes.byteLength; i++) {
      binary += String.fromCharCode(utf8Bytes[i]);
    }
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    expect(decodeShoppingSharePayload(encoded)).toBeNull();
  });

  it('từ chối quantityValue âm hoặc không phải số hữu hạn', () => {
    const invalidQtyPayload: ShoppingSharePayload = {
      ...samplePayload,
      items: [
        {
          ingredientId: 'fixture-pork',
          nameVi: 'Thịt heo nạc',
          quantityValue: -100, // âm
          quantityUnit: 'g',
        },
      ],
    };
    const encoded = encodeShoppingSharePayload(invalidQtyPayload);
    expect(decodeShoppingSharePayload(encoded)).toBeNull();
  });

  it('từ chối phân công cho thành viên không có trong members', () => {
    const invalidAssignPayload: ShoppingSharePayload = {
      ...samplePayload,
      assignments: {
        'fixture-pork': 'GhostMember', // không có trong ['Nam', 'Linh']
      },
    };
    const encoded = encodeShoppingSharePayload(invalidAssignPayload);
    expect(decodeShoppingSharePayload(encoded)).toBeNull();
  });

  it('từ chối danh sách thành viên trùng lặp hoặc items trùng ingredientId', () => {
    const duplicateMembers: ShoppingSharePayload = {
      ...samplePayload,
      members: ['Nam', 'Nam'],
    };
    expect(decodeShoppingSharePayload(encodeShoppingSharePayload(duplicateMembers))).toBeNull();

    const duplicateItems: ShoppingSharePayload = {
      ...samplePayload,
      items: [
        { ingredientId: 'pork', nameVi: 'Thịt 1' },
        { ingredientId: 'pork', nameVi: 'Thịt 2' },
      ],
    };
    expect(decodeShoppingSharePayload(encodeShoppingSharePayload(duplicateItems))).toBeNull();
  });
});
