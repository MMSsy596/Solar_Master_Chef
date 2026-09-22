/**
 * Quản lý cấu trúc dữ liệu và logic phân công mua sắm nhóm,
 * mã hóa/giải mã liên kết chia sẻ không cần máy chủ (Client-First).
 */

export interface ShoppingSharePayload {
  version: 1;
  title?: string;
  asOfDate: string;
  members: string[];
  assignments: Record<string, string>; // ingredientId -> memberName
  completedIds: string[]; // danh sách ingredientId đã mua
}

/**
 * Mã hóa payload danh sách mua sắm sang chuỗi Base64 URL-safe.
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
    console.error('Lỗi khi mã hóa dữ liệu chia sẻ:', err);
    return '';
  }
}

/**
 * Giải mã chuỗi Base64 an toàn thành ShoppingSharePayload.
 * Trả về null nếu chuỗi hỏng hoặc không đúng định dạng.
 */
export function decodeShoppingSharePayload(encoded: string): ShoppingSharePayload | null {
  if (!encoded || typeof encoded !== 'string') return null;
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
    const jsonStr = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(jsonStr);

    // Kiểm tra cấu trúc hợp lệ (schema v1)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      parsed.version === 1 &&
      Array.isArray(parsed.members) &&
      typeof parsed.assignments === 'object' &&
      Array.isArray(parsed.completedIds)
    ) {
      return parsed as ShoppingSharePayload;
    }
    return null;
  } catch {
    return null;
  }
}
