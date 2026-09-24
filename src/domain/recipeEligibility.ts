import type { Recipe } from './types';

export type RecipeExposure = 'public' | 'qa';

// Xác định chế độ exposure hiện tại từ biến môi trường (Node process hoặc Vite import.meta)
const isQaFromMeta = typeof import.meta !== 'undefined' && import.meta.env?.VITE_ENABLE_QA_FIXTURES === 'true';
const isQaFromProcess = typeof process !== 'undefined' && process.env?.VITE_ENABLE_QA_FIXTURES === 'true';

export const currentExposure: RecipeExposure = (isQaFromMeta || isQaFromProcess) ? 'qa' : 'public';

/**
 * Filter recipes based on MVP exposure requirements.
 * 'public': only verified or published
 * 'qa': verified, published, and fixtures
 * 'draft' is NEVER exposed.
 */
export function getEligibleRecipes(recipes: Recipe[], exposure: RecipeExposure = currentExposure): Recipe[] {
  return recipes.filter((r: Recipe) => {
    if (r.status === 'verified' || r.status === 'published') return true;
    if (exposure === 'qa' && r.status === 'fixture') return true;
    return false;
  });
}
