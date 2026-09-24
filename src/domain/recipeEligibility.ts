import type { Recipe } from './types';

export type RecipeExposure = 'public' | 'qa';

export const currentExposure: RecipeExposure =
  ((typeof import.meta !== 'undefined' && (import.meta as any).env && (import.meta as any).env.VITE_ENABLE_QA_FIXTURES === 'true') ||
   (typeof process !== 'undefined' && process.env?.VITE_ENABLE_QA_FIXTURES === 'true'))
    ? 'qa'
    : 'public';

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
