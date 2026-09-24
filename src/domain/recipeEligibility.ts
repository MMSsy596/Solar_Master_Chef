import type { Recipe } from './types';

export interface EligibilityOptions {
  includeDrafts?: boolean;
}

/**
 * Filter recipes based on MVP requirements.
 * Production only sees verified or published recipes.
 * Explicitly passing `includeDrafts: true` allows fixtures/drafts for testing.
 */
export function getEligibleRecipes(recipes: Recipe[], options?: EligibilityOptions): Recipe[] {
  return recipes.filter((r: Recipe) => {
    if (r.status === 'verified' || r.status === 'published') return true;
    if (options?.includeDrafts && (r.status === 'draft' || r.status === 'fixture')) return true;
    return false;
  });
}
