import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  FALLBACK_ICON_SYMBOL,
  resolveIngredientIcon,
  resolveIngredientSpriteHref,
} from '../../../src/features/common/ingredientIconRegistry';
import { IngredientIcon } from '../../../src/features/common/IngredientIcon';

describe('CODE-04 — Centralized Ingredient Icon Mapping, Base URL & Fallbacks', () => {
  const rootDir = path.resolve(__dirname, '../../..');
  const manifestRaw = fs.readFileSync(
    path.join(rootDir, 'public', 'ingredient-icons', 'manifest.json'),
    'utf8',
  );
  const spriteRaw = fs.readFileSync(
    path.join(rootDir, 'public', 'ingredient-icons', 'sprite.svg'),
    'utf8',
  );
  const manifest = JSON.parse(manifestRaw);

  it('toàn bộ symbol khai báo trong manifest.json đều có thẻ <symbol id="..."> tương ứng trong sprite.svg', () => {
    const symbolMatches = Array.from(spriteRaw.matchAll(/<symbol\s+id="([^"]+)"/g)).map(
      (m) => m[1],
    );
    const spriteSymbolSet = new Set(symbolMatches);

    expect(spriteSymbolSet.has(manifest.fallbackSymbol)).toBe(true);

    for (const sym of Object.values(manifest.ingredientIcons) as string[]) {
      expect(spriteSymbolSet.has(sym), `Missing ingredient symbol '${sym}' in sprite.svg`).toBe(
        true,
      );
    }

    for (const catEntry of Object.values(manifest.categoryIcons) as Array<{ symbol: string }>) {
      expect(
        spriteSymbolSet.has(catEntry.symbol),
        `Missing category symbol '${catEntry.symbol}' in sprite.svg`,
      ).toBe(true);
    }
  });

  it('ánh xạ phân tầng chính xác: exact ingredient -> category (bao gồm synonym schema) -> fallback other', () => {
    // 1. Exact canonical ingredient match
    expect(
      resolveIngredientIcon({ ingredientId: 'egg-chicken-raw', category: 'egg' }),
    ).toEqual({
      symbol: 'egg-chicken-raw',
      tier: 'exact-ingredient',
      viewBox: '0 0 64 64',
    });

    // 2. Missing exact ingredient -> direct category match (without ID keyword guessing)
    expect(
      resolveIngredientIcon({ ingredientId: 'unknown-ingredient-pork-word', category: 'vegetable' }),
    ).toEqual({
      symbol: 'vegetable',
      tier: 'category',
      viewBox: '0 0 64 64',
    });

    // 3. Schema category synonym mapping (e.g. plant-protein -> tofu, allium -> herb)
    expect(
      resolveIngredientIcon({ ingredientId: 'missing-soy-item', category: 'plant-protein' }),
    ).toEqual({
      symbol: 'tofu',
      tier: 'category',
      viewBox: '0 0 64 64',
    });
    expect(
      resolveIngredientIcon({ ingredientId: 'missing-garlic-item', category: 'allium' }),
    ).toEqual({
      symbol: 'herb',
      tier: 'category',
      viewBox: '0 0 64 64',
    });

    // 4. Missing ingredient AND missing/unknown category -> fallback 'other'
    expect(
      resolveIngredientIcon({ ingredientId: 'unregistered-xyz', category: 'unknown-category' }),
    ).toEqual({
      symbol: FALLBACK_ICON_SYMBOL,
      tier: 'fallback',
      viewBox: '0 0 64 64',
    });
    expect(resolveIngredientIcon({})).toEqual({
      symbol: 'other',
      tier: 'fallback',
      viewBox: '0 0 64 64',
    });
  });

  it('xây dựng đường dẫn sprite tương thích root (/) và subpath (/master-chef/)', () => {
    expect(resolveIngredientSpriteHref('tomato-fresh-raw', '/')).toBe(
      '/ingredient-icons/sprite.svg#tomato-fresh-raw',
    );
    expect(resolveIngredientSpriteHref('tomato-fresh-raw', '/master-chef/')).toBe(
      '/master-chef/ingredient-icons/sprite.svg#tomato-fresh-raw',
    );
    expect(resolveIngredientSpriteHref('other', '/master-chef')).toBe(
      '/master-chef/ingredient-icons/sprite.svg#other',
    );
  });

  it('tuân thủ accessibility: ẩn trang trí mặc định (aria-hidden) và bật role="img" khi có label độc lập', () => {
    const { rerender, container } = render(
      <IngredientIcon ingredientId="ginger-fresh" category="herb" baseUrl="/master-chef/" />,
    );

    const decorativeSpan = screen.getByTestId('ingredient-icon');
    expect(decorativeSpan).toHaveAttribute('aria-hidden', 'true');
    expect(decorativeSpan).not.toHaveAttribute('role');
    expect(decorativeSpan).toHaveAttribute('data-icon-symbol', 'ginger-fresh');
    expect(container.querySelector('use')?.getAttribute('href')).toBe(
      '/master-chef/ingredient-icons/sprite.svg#ginger-fresh',
    );

    rerender(
      <IngredientIcon
        ingredientId="missing-item"
        category="NonExistent"
        label="Nguyên liệu khác"
      />,
    );

    const labelledImg = screen.getByRole('img', { name: 'Nguyên liệu khác' });
    expect(labelledImg).toHaveAttribute('data-icon-symbol', 'other');
    expect(labelledImg).not.toHaveAttribute('aria-hidden');
  });
});
