import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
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
        recipes={[]}
        ingredients={[fixtureIngredient]}
        sources={[fixtureSource]}

      />
    );
    expect(screen.getByRole('heading', { name: /Wiki Công thức Nấu ăn/i })).toBeInTheDocument();
    expect(screen.getByText(/Chưa có công thức chính thức/i)).toBeInTheDocument();
  });

  it('renders fixture recipes when exposure is qa', () => {
    render(
      <WikiPage
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIngredient]}
        sources={[fixtureSource]}

      />
    );
    expect(screen.getByText('Món số liệu giả lập')).toBeInTheDocument();
    // Assuming UI displays "1p" and "4" with icons
    expect(screen.getByText(/1\s*p/i)).toBeInTheDocument();
  });

  it('filters recipes by search keyword and mealType', async () => {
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

      />
    );

    expect(screen.getByText('Món số liệu giả lập')).toBeInTheDocument();
    expect(screen.getByText('Nước chanh giả lập')).toBeInTheDocument();

    // Search by title
    const searchInput = screen.getByPlaceholderText(/Tìm món, nguyên liệu/i);
    fireEvent.change(searchInput, { target: { value: 'chanh' } });
    await waitFor(() => {
      expect(screen.queryByText('Món số liệu giả lập')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Nước chanh giả lập')).toBeInTheDocument();

    // Clear search and filter by mealType
    fireEvent.change(searchInput, { target: { value: '' } });
    const mealSelect = screen.getByRole('combobox');
    fireEvent.change(mealSelect, { target: { value: 'lunch' } });
    expect(screen.getByText('Món số liệu giả lập')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByText('Nước chanh giả lập')).not.toBeInTheDocument();
    });
  });

  it('opens detail view on recipe click and allows adding to menu', () => {
    const onSelectMock = vi.fn();
    render(
      <WikiPage
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIngredient]}
        sources={[fixtureSource]}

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
    const addBtn = screen.getByRole('button', { name: /Thêm vào thực đơn/i });
    fireEvent.click(addBtn);
    expect(onSelectMock).toHaveBeenCalledWith('fixture-dish');
  });
});
