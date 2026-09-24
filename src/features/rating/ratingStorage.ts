/**
 * Bản ghi đánh giá cá nhân của người dùng cho một món ăn
 */
export interface PersonalRating {
  recipeId: string;
  rating: number; // 1 đến 5 sao
  notes: string;
  createdAt: string;
}

const STORAGE_KEY_PREFIX = 'smc_rating_';

/**
 * Lấy toàn bộ đánh giá cá nhân đã lưu cho món ăn
 */
export function getRecipeRatings(recipeId: string): PersonalRating[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${recipeId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Lỗi khi đọc đánh giá từ storage:', error);
    return [];
  }
}

/**
 * Lưu đánh giá cá nhân mới cho món ăn
 */
export function saveRecipeRating(rating: PersonalRating): void {
  try {
    const current = getRecipeRatings(rating.recipeId);
    const updated = [rating, ...current];
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${rating.recipeId}`, JSON.stringify(updated));
  } catch (error) {
    console.error('Lỗi khi lưu đánh giá vào storage:', error);
    throw new Error('Không thể lưu đánh giá. Bộ nhớ có thể đã đầy.');
  }
}
