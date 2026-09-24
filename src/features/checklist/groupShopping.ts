/**
 * @file groupShopping.ts
 * Quản lý cấu trúc dữ liệu và logic phân công mua sắm nhóm,
 * đóng gói và giải nén liên kết chia sẻ không cần máy chủ (Client-First URL Sharing).
 */

export interface SharedShoppingItem {
  ingredientId: string;
  nameVi: string;
  quantityValue?: number;
  quantityUnit?: string;
  unknownStock?: boolean;
}

export interface ShoppingSharePayload {
  version: 1;
  title?: string;
  asOfDate: string;
  members: string[];
  assignments: Record<string, string>; // ingredientId -> memberName
  completedIds: string[]; // danh sách ingredientId đã mua
  items?: SharedShoppingItem[]; // snapshot danh sách món cần mua để người nhận xem được ngay cả khi không có allocation cục bộ
}

/**
 * Đóng gói payload danh sách mua sắm sang chuỗi Base64 URL-safe.
 */
export function encodeShoppingSharePayload(payload: ShoppingSharePayload): string {
  try {
    const jsonStr = JSON.stringify(payload);
    // Chuyển chuỗi UTF-8 sang Base64 an toàn cho URL
    const utf8Bytes = new TextEncoder().encode(jsonStr);
    let binary = '';
    for (let i = 0; i < utf8Bytes.byteLength; i++) {
      binary += String.fromCharCode(utf8Bytes[i]);
    }
    const base64 = btoa(binary);
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch (err) {
    console.error('Lỗi khi đóng gói dữ liệu chia sẻ:', err);
    return '';
  }
}

function hasProhibitedKeys(obj: unknown): boolean {
  if (obj === null || typeof obj !== 'object') return false;
  if (Array.isArray(obj)) {
    return obj.some(hasProhibitedKeys);
  }
  const proto = Object.getPrototypeOf(obj);
  if (proto !== Object.prototype && proto !== null) return true;
  for (const key of Object.keys(obj)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') return true;
    if (hasProhibitedKeys((obj as Record<string, unknown>)[key])) return true;
  }
  return false;
}

/**
 * Giải nén chuỗi Base64 URL-safe thành ShoppingSharePayload với kiểm tra tính hợp lệ và an toàn nghiêm ngặt:
 * - Giới hạn kích thước payload tối đa 32KB để chống DoS bộ nhớ.
 * - Chống Prototype Pollution qua kiểm tra key đối tượng JSON (chặn __proto__, constructor, prototype).
 * - Kiểm tra định dạng ngày YYYY-MM-DD.
 * - Giới hạn số lượng thành viên (tối đa 20 người, mỗi tên <= 50 ký tự, không trùng lặp).
 * - Kiểm tra assignments (người được giao việc phải thuộc danh sách members) và completedIds.
 * - Kiểm tra items snapshot (số lượng finite non-negative, không trùng lặp ingredientId).
 */
export function decodeShoppingSharePayload(encoded: string): ShoppingSharePayload | null {
  if (!encoded || typeof encoded !== 'string') return null;

  // Giới hạn độ dài chuỗi mã hóa tối đa 32KB
  if (encoded.length > 32768) return null;

  // Chỉ cho phép ký tự base64url hợp lệ
  if (!/^[A-Za-z0-9_-]+$/.test(encoded)) return null;

  try {
    // Khôi phục Base64 chuẩn từ URL-safe
    let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    // Giới hạn kích thước byte tối đa 32KB
    if (bytes.byteLength > 32768) return null;

    const jsonStr = new TextDecoder().decode(bytes);
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonStr);
    } catch {
      return null;
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return null;
    }

    // Chống Prototype Pollution qua duyệt key đối tượng, không gây false positive với văn bản thông thường
    if (hasProhibitedKeys(parsed)) {
      return null;
    }

    const record = parsed as Record<string, unknown>;

    // Kiểm tra version
    if (record.version !== 1) return null;

    // Kiểm tra asOfDate (YYYY-MM-DD)
    if (typeof record.asOfDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(record.asOfDate)) {
      return null;
    }

    // Kiểm tra title nếu có
    if (record.title !== undefined && (typeof record.title !== 'string' || record.title.length > 100)) {
      return null;
    }

    // Kiểm tra members (không trùng lặp)
    if (!Array.isArray(record.members) || record.members.length === 0 || record.members.length > 20) {
      return null;
    }
    const memberSet = new Set<string>();
    for (const m of record.members) {
      if (typeof m !== 'string' || m.trim().length === 0 || m.length > 50) {
        return null;
      }
      if (memberSet.has(m)) return null;
      memberSet.add(m);
    }

    // Kiểm tra assignments (người được giao phải thuộc danh sách members)
    if (typeof record.assignments !== 'object' || record.assignments === null || Array.isArray(record.assignments)) {
      return null;
    }
    const assignEntries = Object.entries(record.assignments);
    if (assignEntries.length > 200) return null;
    for (const [key, val] of assignEntries) {
      if (typeof key !== 'string' || key.length > 100 || typeof val !== 'string' || val.length > 50) {
        return null;
      }
      if (!memberSet.has(val)) {
        return null;
      }
    }

    // Kiểm tra completedIds
    if (!Array.isArray(record.completedIds) || record.completedIds.length > 200) {
      return null;
    }
    for (const id of record.completedIds) {
      if (typeof id !== 'string' || id.length > 100) {
        return null;
      }
    }

    // Kiểm tra items nếu có (Option A snapshot)
    if (record.items !== undefined) {
      if (!Array.isArray(record.items) || record.items.length > 200) {
        return null;
      }
      const itemIdSet = new Set<string>();
      for (const it of record.items) {
        if (typeof it !== 'object' || it === null) return null;
        const itRec = it as Record<string, unknown>;
        if (typeof itRec.ingredientId !== 'string' || itRec.ingredientId.length > 100) return null;
        if (itemIdSet.has(itRec.ingredientId)) return null;
        itemIdSet.add(itRec.ingredientId);
        if (typeof itRec.nameVi !== 'string' || itRec.nameVi.length > 100) return null;
        if (itRec.quantityValue !== undefined) {
          if (
            typeof itRec.quantityValue !== 'number' ||
            !Number.isFinite(itRec.quantityValue) ||
            itRec.quantityValue < 0
          ) {
            return null;
          }
        }
        if (itRec.quantityUnit !== undefined && typeof itRec.quantityUnit !== 'string') return null;
        if (itRec.unknownStock !== undefined && typeof itRec.unknownStock !== 'boolean') return null;
      }
    }

    return record as unknown as ShoppingSharePayload;
  } catch {
    return null;
  }
}
