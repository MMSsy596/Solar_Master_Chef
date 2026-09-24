import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChefChatAssistant } from '../../../src/features/chat/ChefChatAssistant';
import { ingredient, recipe } from '../../fixtures/contract';
import type { ContractBundle, Ingredient, Recipe } from '../../../src/domain/types';

const beefIngredient: Ingredient = {
  ...(structuredClone(ingredient) as Ingredient),
  id: 'beef-sirloin-raw',
  nameVi: 'Thăn bò tươi',
  aliases: [],
  purchaseGroupId: 'beef-sirloin-raw',
  sourceIds: [],
};

const makeRecipe = (overrides: Partial<Recipe>): Recipe => ({
  ...(structuredClone(recipe) as Recipe),
  ...overrides,
  status: 'fixture',
  sourceIds: [],
  reviewedBy: null,
  reviewedAt: null,
  safetyReview: null,
});

const qaCatalog: Pick<ContractBundle, 'ingredients' | 'recipes'> = {
  ingredients: [beefIngredient],
  recipes: [
    makeRecipe({
      id: 'fixture-beef',
      titleVi: 'Bò xào kiểm thử',
      ingredients: [{
        ingredientId: 'beef-sirloin-raw',
        quantity: { value: 200, unit: 'g' },
        role: 'main',
        required: true,
        scaling: 'linear',
      }],
      mealTypes: ['lunch', 'dinner'],
    }),
    makeRecipe({ id: 'fixture-soup', titleVi: 'Canh rau kiểm thử', mealTypes: ['lunch', 'dinner'] }),
    makeRecipe({ id: 'fixture-drink', titleVi: 'Trà kiểm thử', mealTypes: ['drink'] }),
  ],
};

describe('ChefChatAssistant UI Component', () => {
  it('renders correctly with title and quick prompt chips', () => {
    render(<ChefChatAssistant catalog={qaCatalog} exposure="qa" />);
    expect(screen.getByText('Trợ lý Bếp Trưởng')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Hôm nay thèm thịt bò/i)).toBeInTheDocument();
    expect(screen.getByText('Hôm nay muốn ăn thịt bò')).toBeInTheDocument();
  });

  it('triggers recommendation when clicking a sample prompt chip in isolated QA data', () => {
    const handleSelect = vi.fn();
    render(
      <ChefChatAssistant
        catalog={qaCatalog}
        exposure="qa"
        onSelectRecipeForMenu={handleSelect}
      />
    );

    fireEvent.click(screen.getByText('Hôm nay muốn ăn thịt bò'));
    expect(screen.getByText(/Bếp Trưởng gợi ý các món sử dụng nguyên liệu/i)).toBeInTheDocument();
    expect(screen.getByText('Món Chính Đậm Đà')).toBeInTheDocument();
    expect(screen.getByText('Món Canh & Rau Tươi Mát')).toBeInTheDocument();
    expect(screen.getByText('Đồ Uống & Tráng Miệng Kèm Theo')).toBeInTheDocument();

    const addButtons = screen.getAllByRole('button', { name: /\+ Thêm vào mâm/i });
    expect(addButtons.length).toBeGreaterThan(0);
    fireEvent.click(addButtons[0]);
    expect(handleSelect).toHaveBeenCalledTimes(1);
  });

  it('handles manual typed query and submit via button', () => {
    render(<ChefChatAssistant catalog={qaCatalog} exposure="qa" />);

    const input = screen.getByPlaceholderText(/Hôm nay thèm thịt bò/i);
    fireEvent.change(input, { target: { value: 'Bữa tối thanh đạm ít calo' } });
    fireEvent.click(screen.getByRole('button', { name: /Gợi ý ngay/i }));

    expect(screen.getByText(/Bếp Trưởng gợi ý danh sách món cho bữa tối/i)).toBeInTheDocument();
  });

  it('hiển thị empty state trung thực ở public dù caller truyền fixture', () => {
    render(<ChefChatAssistant catalog={qaCatalog} exposure="public" />);

    const input = screen.getByPlaceholderText(/Hôm nay thèm thịt bò/i);
    fireEvent.change(input, { target: { value: 'Hôm nay muốn ăn thịt bò' } });
    fireEvent.click(screen.getByRole('button', { name: /Gợi ý ngay/i }));

    expect(screen.getByText(/Hiện chưa có công thức kiểm duyệt phù hợp trong danh mục/i)).toBeInTheDocument();
    expect(screen.getByText(/Hiện chưa có công thức kiểm duyệt công khai phù hợp/i)).toBeInTheDocument();
    expect(screen.queryByText('Món Chính Đậm Đà')).not.toBeInTheDocument();
  });
});
