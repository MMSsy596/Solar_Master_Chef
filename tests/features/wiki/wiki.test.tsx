import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WikiPage } from '../../../src/features/wiki/WikiPage';
import { ingredient, recipe, source } from '../../fixtures/contract';
import type { Recipe, Ingredient, Source } from '../../../src/domain/types';

describe('T11 - WikiPage component', () => {
  const fixtureRecipe: Recipe = structuredClone(recipe) as Recipe;
  const fixtureIngredient: Ingredient = structuredClone(ingredient) as Ingredient;
  const fixtureSource: Source = structuredClone(source) as Source;

  it('renders truthful empty state when no recipes are verified and fixtures disabled', () => {
    render(
      <WikiPage
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIngredient]}
        sources={[fixtureSource]}
        allowFixtures={false}
      />
    );
    expect(screen.getByRole('heading', { name: /Wiki Công thức Nấu ăn/i })).toBeInTheDocument();
    expect(screen.getByText(/Hiện chưa có công thức nào được kiểm duyệt xuất bản chính thức/i)).toBeInTheDocument();
  });

  it('renders fixture recipes when allowFixtures is enabled', () => {
    render(
      <WikiPage
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIngredient]}
        sources={[fixtureSource]}
        allowFixtures={true}
      />
    );
    expect(screen.getByText('Món số liệu giả lập')).toBeInTheDocument();
    expect(screen.getByText(/Nấu: 1p/i)).toBeInTheDocument();
    expect(screen.getByText(/Suất: 4/i)).toBeInTheDocument();
  });

  it('filters recipes by search keyword and mealType', () => {
    const drinkRecipe: Recipe = {
      ...(structuredClone(recipe) as Recipe),
      id: 'fixture-drink',
      titleVi: 'Nước chanh giả lập',
      mealTypes: ['drink'],
    };

    render(
      <WikiPage
        recipes={[fixtureRecipe, drinkRecipe]}
        ingredients={[fixtureIngredient]}
        sources={[fixtureSource]}
        allowFixtures={true}
      />
    );

    expect(screen.getByText('Món số liệu giả lập')).toBeInTheDocument();
    expect(screen.getByText('Nước chanh giả lập')).toBeInTheDocument();

    // Search by title
    const searchInput = screen.getByPlaceholderText(/Tìm theo tên món hoặc nguyên liệu/i);
    fireEvent.change(searchInput, { target: { value: 'chanh' } });
    expect(screen.queryByText('Món số liệu giả lập')).not.toBeInTheDocument();
    expect(screen.getByText('Nước chanh giả lập')).toBeInTheDocument();

    // Clear search and filter by mealType
    fireEvent.change(searchInput, { target: { value: '' } });
    const mealSelect = screen.getByRole('combobox');
    fireEvent.change(mealSelect, { target: { value: 'lunch' } });
    expect(screen.getByText('Món số liệu giả lập')).toBeInTheDocument();
    expect(screen.queryByText('Nước chanh giả lập')).not.toBeInTheDocument();
  });

  it('opens detail view on recipe click and allows adding to menu', () => {
    const onSelectMock = vi.fn();
    render(
      <WikiPage
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIngredient]}
        sources={[fixtureSource]}
        allowFixtures={true}
        onSelectRecipeForMenu={onSelectMock}
      />
    );

    // Click recipe card
    const card = screen.getByText('Món số liệu giả lập');
    fireEvent.click(card);

    // Detail drawer opens
    expect(screen.getByRole('heading', { name: /Nguyên liệu cần dùng/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Các bước thực hiện/i })).toBeInTheDocument();
    expect(screen.getByText(/Bước giả lập A/i)).toBeInTheDocument();
    expect(screen.getByText(/Bước giả lập B/i)).toBeInTheDocument();

    // Click Add to menu button
    const addBtn = screen.getByRole('button', { name: /\+ Thêm món này vào thực đơn/i });
    fireEvent.click(addBtn);
    expect(onSelectMock).toHaveBeenCalledWith('fixture-dish');
  });
});
