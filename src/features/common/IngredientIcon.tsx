import React from 'react';
import { cn } from '../../lib/utils';

export interface IngredientIconProps {
  ingredientId?: string;
  category?: string;
  className?: string;
  size?: number;
  label?: string;
}

const SPECIFIC_ICONS: Record<string, string> = {
  'choy-sum-fresh': 'choy-sum-fresh',
  'egg-chicken-raw': 'egg-chicken-raw',
  'egg-duck-raw': 'egg-duck-raw',
  'ginger-fresh': 'ginger-fresh',
  'lemongrass-fresh': 'lemongrass-fresh',
  'mung-bean-whole-dry': 'mung-bean-whole-dry',
  'mustard-greens-fresh': 'mustard-greens-fresh',
  'rice-glutinous-dry': 'rice-glutinous-dry',
  'rice-regular-dry': 'rice-regular-dry',
  'tomato-fresh-raw': 'tomato-fresh-raw',
};

const CATEGORY_FALLBACKS: Record<string, string> = {
  vegetable: 'vegetable',
  herb: 'herb',
  allium: 'herb',
  root: 'root',
  tuber: 'tuber',
  fruit: 'fruit',
  meat: 'meat',
  poultry: 'poultry',
  fish: 'fish',
  seafood: 'seafood',
  egg: 'egg',
  legume: 'legume',
  grain: 'grain',
  carb: 'noodle',
  noodle: 'noodle',
  tofu: 'tofu',
  'plant-protein': 'tofu',
  mushroom: 'mushroom',
  dairy: 'dairy',
  spice: 'spice',
  oil: 'oil',
  bakery: 'bakery',
  beverage: 'beverage',
  drink: 'beverage',
};

export const IngredientIcon: React.FC<IngredientIconProps> = ({
  ingredientId,
  category,
  className,
  size = 24,
  label,
}) => {
  let symbol = 'other';

  if (ingredientId && SPECIFIC_ICONS[ingredientId]) {
    symbol = SPECIFIC_ICONS[ingredientId];
  } else if (category && CATEGORY_FALLBACKS[category]) {
    symbol = CATEGORY_FALLBACKS[category];
  } else if (ingredientId) {
    // Heuristic inference based on ID keywords
    if (ingredientId.includes('pork') || ingredientId.includes('beef') || ingredientId.includes('meat')) {
      symbol = 'meat';
    } else if (ingredientId.includes('chicken') || ingredientId.includes('poultry')) {
      symbol = 'poultry';
    } else if (ingredientId.includes('shrimp') || ingredientId.includes('crab') || ingredientId.includes('seafood')) {
      symbol = 'seafood';
    } else if (ingredientId.includes('fish') || ingredientId.includes('ca-')) {
      symbol = 'fish';
    } else if (ingredientId.includes('tofu') || ingredientId.includes('dau-phu')) {
      symbol = 'tofu';
    } else if (ingredientId.includes('egg') || ingredientId.includes('trung')) {
      symbol = 'egg';
    } else if (ingredientId.includes('rice') || ingredientId.includes('gao') || ingredientId.includes('xoi')) {
      symbol = 'grain';
    } else if (ingredientId.includes('noodle') || ingredientId.includes('pho') || ingredientId.includes('bun') || ingredientId.includes('mi')) {
      symbol = 'noodle';
    } else if (ingredientId.includes('tea') || ingredientId.includes('tra') || ingredientId.includes('drink')) {
      symbol = 'beverage';
    } else if (ingredientId.includes('potato') || ingredientId.includes('khoai')) {
      symbol = 'tuber';
    } else if (ingredientId.includes('carrot') || ingredientId.includes('garlic') || ingredientId.includes('onion')) {
      symbol = 'root';
    } else if (ingredientId.includes('greens') || ingredientId.includes('spinach') || ingredientId.includes('cai') || ingredientId.includes('rau')) {
      symbol = 'vegetable';
    }
  }

  return (
    <span
      className={cn("inline-flex items-center justify-center shrink-0 rounded-lg overflow-hidden", className)}
      style={{ width: size, height: size }}
      title={label}
      aria-label={label}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className="w-full h-full drop-shadow-xs"
        aria-hidden={!label}
      >
        <use href={`/ingredient-icons/sprite.svg#${symbol}`} />
      </svg>
    </span>
  );
};
