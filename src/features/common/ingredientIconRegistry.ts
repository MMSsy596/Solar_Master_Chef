import iconManifest from '../../../public/ingredient-icons/manifest.json' with { type: 'json' };

export type IngredientIconSizeToken = keyof typeof iconManifest.sizesPx;

export interface ResolvedIngredientIcon {
  symbol: string;
  tier: 'exact-ingredient' | 'category' | 'fallback';
  viewBox: string;
}

/**
 * Deterministic schema-to-manifest category mapping for canonical Ingredient categories
 * that use a broader schema name than the visual icon manifest.
 * No string/keyword heuristics on ingredient IDs are permitted.
 */
const SCHEMA_CATEGORY_TO_MANIFEST_KEY: Readonly<Record<string, keyof typeof iconManifest.categoryIcons>> = {
  allium: 'herb',
  'plant-protein': 'tofu',
  carb: 'grain',
  drink: 'beverage',
  seasoning: 'spice',
};

const INGREDIENT_ICON_MAP: Readonly<Record<string, string>> = iconManifest.ingredientIcons;
const CATEGORY_ICON_MAP: Readonly<
  Record<string, { labelVi: string; symbol: string }>
> = iconManifest.categoryIcons;

export const FALLBACK_ICON_SYMBOL: string = iconManifest.fallbackSymbol;
export const ICON_SPRITE_REL_PATH: string = iconManifest.sprite;
export const ICON_VIEWBOX: string = iconManifest.viewBox;
export const ICON_SIZES_PX: Readonly<Record<IngredientIconSizeToken, number>> = iconManifest.sizesPx;

/**
 * Centralized resolver:
 * 1. Exact `ingredientIcons[ingredientId]`
 * 2. Exact `categoryIcons[category]` (or deterministic schema category synonym)
 * 3. `fallbackSymbol` (`'other'`)
 */
export function resolveIngredientIcon(options: {
  ingredientId?: string | null;
  category?: string | null;
}): ResolvedIngredientIcon {
  const cleanId = options.ingredientId?.trim();
  if (cleanId && Object.prototype.hasOwnProperty.call(INGREDIENT_ICON_MAP, cleanId)) {
    return {
      symbol: INGREDIENT_ICON_MAP[cleanId]!,
      tier: 'exact-ingredient',
      viewBox: ICON_VIEWBOX,
    };
  }

  const cleanCategory = options.category?.trim();
  if (cleanCategory) {
    if (Object.prototype.hasOwnProperty.call(CATEGORY_ICON_MAP, cleanCategory)) {
      return {
        symbol: CATEGORY_ICON_MAP[cleanCategory]!.symbol,
        tier: 'category',
        viewBox: ICON_VIEWBOX,
      };
    }
    const mappedKey = SCHEMA_CATEGORY_TO_MANIFEST_KEY[cleanCategory];
    if (mappedKey && Object.prototype.hasOwnProperty.call(CATEGORY_ICON_MAP, mappedKey)) {
      return {
        symbol: CATEGORY_ICON_MAP[mappedKey]!.symbol,
        tier: 'category',
        viewBox: ICON_VIEWBOX,
      };
    }
  }

  return {
    symbol: FALLBACK_ICON_SYMBOL,
    tier: 'fallback',
    viewBox: ICON_VIEWBOX,
  };
}

function normalizeSpriteBaseUrl(rawBase?: string): string {
  const envBase =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? String(import.meta.env.BASE_URL)
      : '/';
  const candidate = (rawBase ?? envBase).trim();
  if (!candidate || candidate === '/') {
    return '/';
  }
  let normalized = candidate.startsWith('/') ? candidate : `/${candidate}`;
  normalized = normalized.replace(/\/{2,}/g, '/');
  if (!normalized.endsWith('/')) {
    normalized += '/';
  }
  return normalized;
}

/**
 * Builds base-URL-aware `<use href="...">` target for SVG sprite symbols.
 */
export function resolveIngredientSpriteHref(symbol: string, baseUrl?: string): string {
  const base = normalizeSpriteBaseUrl(baseUrl);
  const spriteRel = ICON_SPRITE_REL_PATH.replace(/^\/+/, '');
  return `${base}${spriteRel}#${symbol}`;
}
