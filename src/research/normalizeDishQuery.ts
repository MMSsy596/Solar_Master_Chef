import { ResearchError } from './errors.ts';

export interface NormalizedDishQuery {
  raw: string;
  displayQuery: string;
  normalizedQuery: string;
  slug: string;
}

const DIACRITICS_MAP: Record<string, string> = {
  à: 'a', á: 'a', ả: 'a', ã: 'a', ạ: 'a',
  ă: 'a', ằ: 'a', ắ: 'a', ẳ: 'a', ẵ: 'a', ặ: 'a',
  â: 'a', ầ: 'a', ấn: 'a', ẩ: 'a', ẫ: 'a', ậ: 'a',
  è: 'e', é: 'e', ẻ: 'e', ẽ: 'e', ẹ: 'e',
  ê: 'e', ề: 'e', ế: 'e', ể: 'e', ễ: 'e', ệ: 'e',
  ì: 'i', í: 'i', ỉ: 'i', ĩ: 'i', ị: 'i',
  ò: 'o', ó: 'o', ỏ: 'o', õ: 'o', ọ: 'o',
  ô: 'o', ồ: 'o', ố: 'o', ổ: 'o', ỗ: 'o', ộ: 'o',
  ơ: 'o', ờ: 'o', ớ: 'o', ở: 'o', ỡ: 'o', ợ: 'o',
  ù: 'u', ú: 'u', ủ: 'u', ũ: 'u', ụ: 'u',
  ư: 'u', ừ: 'u', ứ: 'u', ử: 'u', ữ: 'u', ự: 'u',
  ỳ: 'y', ý: 'y', ỷ: 'y', ỹ: 'y', ỵ: 'y',
  đ: 'd',
};

export function removeVietnameseTones(str: string): string {
  let normalized = str.normalize('NFC').toLowerCase();
  for (const [char, replacement] of Object.entries(DIACRITICS_MAP)) {
    normalized = normalized.replaceAll(char, replacement);
  }
  return normalized
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function slugifyVietnamese(text: string): string {
  const withoutTones = removeVietnameseTones(text);
  return withoutTones
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeDishQuery(rawQuery: string): NormalizedDishQuery {
  if (!rawQuery || typeof rawQuery !== 'string') {
    throw new ResearchError('INVALID_REQUEST', 'Tên món ăn không được để trống.');
  }

  // Normalize Unicode NFC and collapse multiple spaces
  const clean = rawQuery.normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!clean) {
    throw new ResearchError('INVALID_REQUEST', 'Tên món ăn không được để trống.');
  }

  // Capitalize first letter of words for displayQuery
  const displayQuery = clean
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const normalizedQuery = clean.toLocaleLowerCase('vi');
  const slug = slugifyVietnamese(clean);

  if (!slug) {
    throw new ResearchError('INVALID_REQUEST', `Tên món '${rawQuery}' không hợp lệ hoặc chỉ chứa ký tự đặc biệt.`);
  }

  return {
    raw: rawQuery,
    displayQuery,
    normalizedQuery,
    slug,
  };
}
