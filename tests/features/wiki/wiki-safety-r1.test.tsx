import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { WikiPage } from '../../../src/features/wiki/WikiPage';
import { RecipeRouteDetail } from '../../../src/router/RecipeRouteDetail';
import { DISH_CULINARY_METADATA, getDishMetadata } from '../../../src/data/dishMetadata';
import { defaultCatalogBundle } from '../../../src/data/defaultCatalog';
import { getEligibleRecipes } from '../../../src/domain/recipeEligibility';
import { ingredient, recipe, source } from '../../fixtures/contract';
import type { Ingredient, Recipe, Source } from '../../../src/domain/types';

describe('WIKI_SEED_METADATA_SAFETY_R1 — Safety, Provenance & Dictionary Integrity', () => {
  const baseRecipe: Recipe = structuredClone(recipe) as Recipe;
  const baseIngredient: Ingredient = structuredClone(ingredient) as Ingredient;
  const baseSource: Source = structuredClone(source) as Source;

  it('món ăn chưa có trong từ điển trả về metadata rỗng trung thực (null), không tự dựng claim', () => {
    const unknownMeta = getDishMetadata('unknown-dish-xyz-999');
    expect(unknownMeta.flavorProfileVi).toBeNull();
    expect(unknownMeta.originVi).toBeNull();
  });

  it('dishMetadata.ts tuyệt đối không chứa từ khóa bệnh lý, y học, Đông y hay URL giả -12345', () => {
    const forbiddenClaims = [
      /ung\s*thư/i,
      /mỡ\s*máu/i,
      /huyết\s*áp/i,
      /miễn\s*dịch/i,
      /kháng\s*viêm/i,
      /kháng\s*sinh/i,
      /giải\s*độc/i,
      /bổ\s*não/i,
      /huyết\s*khối/i,
      /hậu\s*sản/i,
      /đông\s*y/i,
      /dược\s*tính/i,
      /tỳ\s*vị/i,
      /cholesterol/i,
      /vitamin/i,
      /kcal/i,
      /calo/i,
      /-12345\b/,
    ];

    for (const [key, meta] of Object.entries(DISH_CULINARY_METADATA)) {
      const combined = `${meta.flavorProfileVi ?? ''} ${meta.originVi ?? ''}`;
      for (const regex of forbiddenClaims) {
        expect(combined, `Entry '${key}' violated forbidden claim pattern ${regex}`).not.toMatch(
          regex,
        );
      }
    }

    const rawFile = fs.readFileSync(
      path.resolve(__dirname, '../../../src/data/dishMetadata.ts'),
      'utf8',
    );
    expect(rawFile).not.toContain('tinhChatDongY');
    expect(rawFile).not.toContain('healthTags');
    expect(rawFile).not.toContain('benefitsVi');
    expect(rawFile).not.toContain('-12345');
  });

  it('WikiPage tab Từ điển nguyên liệu chỉ hiển thị đúng các Ingredient từ catalog chính thống, không tự bịa thêm bản ghi', () => {
    render(
      <WikiPage
        recipes={[]}
        ingredients={[baseIngredient]}
        sources={[baseSource]}
      />,
    );

    const dictTab = screen.getByRole('tab', { name: /Từ điển nguyên liệu \(1\)/i });
    fireEvent.click(dictTab);

    const cards = screen.getAllByTestId(/^canonical-ingredient-/);
    expect(cards).toHaveLength(1);
    expect(screen.getByTestId(`canonical-ingredient-${baseIngredient.id}`)).toBeInTheDocument();
    expect(screen.queryByText(/Dược tính Y học Cổ truyền/i)).not.toBeInTheDocument();
  });

  it('RecipeRouteDetail không hiển thị mục công dụng sức khỏe hay kcal giả khi nutrition.status === unknown', () => {
    const unknownRecipe: Recipe = {
      ...baseRecipe,
      id: 'fixture-unknown-dish-no-meta',
      nutrition: { status: 'unknown' },
    };

    render(
      <RecipeRouteDetail
        recipe={unknownRecipe}
        ingredients={[baseIngredient]}
        sources={[baseSource]}
      />,
    );

    expect(screen.getByText(/Chưa kiểm định \(unknown\)/i)).toBeInTheDocument();
    expect(screen.queryByText(/Công dụng dinh dưỡng/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Dược tính Y học Cổ truyền/i)).not.toBeInTheDocument();
  });

  it('chế độ public với approvedCount=0 tiếp tục trả đúng 0 công thức trên defaultCatalogBundle', () => {
    expect(defaultCatalogBundle.recipes).toEqual([]);
    expect(getEligibleRecipes(defaultCatalogBundle.recipes, 'public')).toEqual([]);
  });
});
