import type { Ingredient, Recipe, Source, ContractBundle } from '../domain/types';

import choySum from '../../content/ingredients/choy-sum-fresh.json' with { type: 'json' };
import eggChicken from '../../content/ingredients/egg-chicken-raw.json' with { type: 'json' };
import eggDuck from '../../content/ingredients/egg-duck-raw.json' with { type: 'json' };
import ginger from '../../content/ingredients/ginger-fresh.json' with { type: 'json' };
import lemongrass from '../../content/ingredients/lemongrass-fresh.json' with { type: 'json' };
import mungBean from '../../content/ingredients/mung-bean-whole-dry.json' with { type: 'json' };
import mustardGreens from '../../content/ingredients/mustard-greens-fresh.json' with { type: 'json' };
import riceGlutinous from '../../content/ingredients/rice-glutinous-dry.json' with { type: 'json' };
import riceRegular from '../../content/ingredients/rice-regular-dry.json' with { type: 'json' };
import tomato from '../../content/ingredients/tomato-fresh-raw.json' with { type: 'json' };
import { publicRecipes, publicSources } from './generated/publicCatalog.generated.ts';

/**
 * Production/public catalog.
 *
 * Recipe and source data stay empty until a trusted publication manifest exists.
 * Synthetic fixtures and QA-HOLD recipe/source metadata must only be supplied by
 * test/dev harnesses and must never enter the default production import graph.
 */
export const defaultIngredients: Ingredient[] = [
  choySum as Ingredient,
  eggChicken as Ingredient,
  eggDuck as Ingredient,
  ginger as Ingredient,
  lemongrass as Ingredient,
  mungBean as Ingredient,
  mustardGreens as Ingredient,
  riceGlutinous as Ingredient,
  riceRegular as Ingredient,
  tomato as Ingredient,
];

export const defaultSources: Source[] = publicSources;

/** Kept as an empty compatibility export; fixtures live outside production data. */
export const fixtureRecipes: Recipe[] = [];

export const allIngredients: Ingredient[] = defaultIngredients;
export const allRecipes: Recipe[] = publicRecipes;

export const defaultCatalogBundle: Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'> = {
  ingredients: allIngredients,
  recipes: allRecipes,
  sources: defaultSources,
};

function cyrb53(str: string, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

export const defaultCatalogRevision = `rev-${cyrb53(JSON.stringify(defaultCatalogBundle)).toString(36)}`;

/**
 * Selection tips are intentionally empty in the public baseline.
 * Add only reviewed, provenance-backed guidance through the appropriate owner.
 */
export const ingredientSelectionTips: Record<string, string> = {};

export function getIngredientSelectionTip(ingredientId: string, ingredientName?: string): string {
  void ingredientId;
  void ingredientName;
  return 'Chưa có hướng dẫn chọn mua đã được kiểm duyệt cho nguyên liệu này.';
}
