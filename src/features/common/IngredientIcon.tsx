import React from 'react';
import { cn } from '../../lib/utils';
import {
  ICON_SIZES_PX,
  resolveIngredientIcon,
  resolveIngredientSpriteHref,
  type IngredientIconSizeToken,
} from './ingredientIconRegistry';

export interface IngredientIconProps {
  ingredientId?: string | null;
  category?: string | null;
  size?: number | IngredientIconSizeToken;
  /**
   * Accessible label when the icon stands alone without adjacent visible ingredient text.
   * Leave omitted when rendered beside visible `ingredient.nameVi` so screen readers do not double-announce.
   */
  label?: string;
  baseUrl?: string;
  className?: string;
}

export const IngredientIcon: React.FC<IngredientIconProps> = ({
  ingredientId,
  category,
  size = 'list',
  label,
  baseUrl,
  className,
}) => {
  const pixelSize = typeof size === 'number' ? size : ICON_SIZES_PX[size] ?? ICON_SIZES_PX.list;
  const resolved = resolveIngredientIcon({ ingredientId, category });
  const href = resolveIngredientSpriteHref(resolved.symbol, baseUrl);
  const trimmedLabel = label?.trim();
  const isDecorative = !trimmedLabel;

  return (
    <span
      data-testid="ingredient-icon"
      data-icon-symbol={resolved.symbol}
      data-icon-tier={resolved.tier}
      role={isDecorative ? undefined : 'img'}
      aria-label={isDecorative ? undefined : trimmedLabel}
      aria-hidden={isDecorative ? true : undefined}
      className={cn('inline-flex items-center justify-center shrink-0 select-none', className)}
      style={{ width: pixelSize, height: pixelSize }}
    >
      <svg
        width={pixelSize}
        height={pixelSize}
        viewBox={resolved.viewBox}
        aria-hidden="true"
        focusable="false"
        className="w-full h-full"
      >
        <use href={href} />
      </svg>
    </span>
  );
};
