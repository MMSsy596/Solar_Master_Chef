import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RecommendPage } from '../../../src/features/recommend/RecommendPage';
import { ingredient, recipe, lot, source } from '../../fixtures/contract';
import type { Recipe, Ingredient, Source, InventoryLot } from '../../../src/domain/types';

describe('T07 - RecommendPage component', () => {
  const fixtureRecipe: Recipe = structuredClone(recipe) as Recipe;
  const fixtureIngredient: Ingredient = structuredClone(ingredient) as Ingredient;
  const fixtureSource: Source = structuredClone(source) as Source;
  const fixtureLot: InventoryLot = structuredClone(lot) as InventoryLot;

  const catalog = {
    recipes: [fixtureRecipe],
    ingredients: [fixtureIngredient],
    sources: [fixtureSource],
  };

  it('renders filter controls and searches for recommendations', () => {
    render(
      <RecommendPage
        catalog={catalog}
        inventorySnapshot={[fixtureLot]}
        asOfDate="2026-09-21"
      />
    );

    expect(screen.getByRole('heading', { name: /Gợi ý Món ăn Thông minh/i })).toBeInTheDocument();

    const searchBtn = screen.getByRole('button', { name: /Tìm Gợi ý Món Ăn/i });
    fireEvent.click(searchBtn);

    expect(screen.getByRole('heading', { name: /Kết quả gợi ý/i })).toBeInTheDocument();
    expect(screen.getByText('Món số liệu giả lập')).toBeInTheDocument();
    expect(screen.getByText('Đủ nguyên liệu')).toBeInTheDocument();
  });

  it('calls onSelectRecipeForMenu when clicking Add to menu', () => {
    const onSelectMock = vi.fn();
    render(
      <RecommendPage
        catalog={catalog}
        inventorySnapshot={[fixtureLot]}
        asOfDate="2026-09-21"
        onSelectRecipeForMenu={onSelectMock}
      />
    );

    const searchBtn = screen.getByRole('button', { name: /Tìm Gợi ý Món Ăn/i });
    fireEvent.click(searchBtn);

    const addBtn = screen.getByRole('button', { name: /Thêm vào thực đơn/i });
    fireEvent.click(addBtn);
    expect(onSelectMock).toHaveBeenCalledWith('fixture-dish');
  });

  it('cho phép chọn mức độ calo trong bộ lọc tìm kiếm', () => {
    render(
      <RecommendPage
        catalog={catalog}
        inventorySnapshot={[fixtureLot]}
        asOfDate="2026-09-21"
      />
    );

    expect(screen.getByText(/Nhu cầu Calo:/i)).toBeInTheDocument();
    const caloSelect = screen.getByRole('combobox', { name: /Nhu cầu Calo:/i }) || screen.getAllByRole('combobox')[1];
    fireEvent.change(caloSelect, { target: { value: 'low' } });

    const searchBtn = screen.getByRole('button', { name: /Tìm Gợi ý Món Ăn/i });
    fireEvent.click(searchBtn);
    // Khi tìm kiếm thành công với bộ lọc calo
    expect(screen.getByRole('heading', { name: /Kết quả gợi ý/i })).toBeInTheDocument();
  });

  it('ở chế độ public: ẩn hoàn toàn checkbox synthetic và không hiển thị fixture gợi ý', () => {
    render(
      <RecommendPage
        catalog={catalog}
        inventorySnapshot={[fixtureLot]}
        asOfDate="2026-09-21"
        exposure="public"
      />
    );

    expect(screen.queryByText(/Synthetic Fixtures \(QA\)/i)).not.toBeInTheDocument();

    const searchBtn = screen.getByRole('button', { name: /Tìm Gợi ý Món Ăn/i });
    fireEvent.click(searchBtn);

    expect(screen.getByText(/Hiện chưa có công thức kiểm duyệt công khai/i)).toBeInTheDocument();
    expect(screen.queryByText('Món số liệu giả lập')).not.toBeInTheDocument();
  });

  it('ở chế độ qa: hiển thị checkbox synthetic fixtures', () => {
    render(
      <RecommendPage
        catalog={catalog}
        inventorySnapshot={[fixtureLot]}
        asOfDate="2026-09-21"
        exposure="qa"
      />
    );

    expect(screen.getByText(/Synthetic Fixtures \(QA\)/i)).toBeInTheDocument();
  });
});

