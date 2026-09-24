import { describe, it, expect } from 'vitest';
import { parseChefChat, type ChefChatResponse } from '../../../src/features/chat/chefAssistant';
import { defaultCatalogBundle } from '../../../src/data/defaultCatalog';
import type { ContractBundle, Ingredient, Recipe } from '../../../src/domain/types';

const mockBeefIngredient: Ingredient = {
  ...defaultCatalogBundle.ingredients[0],
  id: 'beef-sirloin-raw',
  nameVi: 'Thăn bò tươi',
  sourceIds: ['src-seed-beef'],
};

const mockBeefRecipe: Recipe = {
  ...defaultCatalogBundle.recipes[0],
  id: 'fixture-beef-stir-fry',
  titleVi: 'Bò xào hành tây (Kiểm thử)',
  status: 'fixture',
  sourceIds: ['src-seed-beef'],
  mealTypes: ['lunch', 'dinner'],
  ingredients: [
    {
      ingredientId: 'beef-sirloin-raw',
      quantity: { value: 200, unit: 'g' },
      role: 'main',
      required: true,
      scaling: 'linear',
    },
  ],
  nutrition: { status: 'complete', kcalPerServing: 300 },
};

const mockCatalog: Pick<ContractBundle, 'ingredients' | 'recipes'> = {
  ingredients: [...defaultCatalogBundle.ingredients, mockBeefIngredient],
  recipes: [...defaultCatalogBundle.recipes, mockBeefRecipe],
};

describe('Chef Assistant - Natural Language Chat Parser', () => {
  it('nhận diện chính xác yêu cầu tìm món có thịt bò và trả về món chính, món phụ, đồ uống ở chế độ QA', () => {
    const query = 'hôm nay mình muốn ăn thịt bò';
    const response: ChefChatResponse = parseChefChat(query, mockCatalog, 'qa');

    expect(response.detectedIngredients.length).toBeGreaterThan(0);
    expect(response.detectedIngredients.some(i => i.id === 'beef-sirloin-raw' || i.nameVi.includes('bò'))).toBe(true);

    // Phải có món chính liên quan đến thịt bò
    expect(response.mainDishes.length).toBeGreaterThan(0);
    expect(response.mainDishes.some(r => r.titleVi.includes('Bò'))).toBe(true);

    // Có gợi ý món phụ/canh và đồ uống đi kèm
    expect(response.sideDishes.length).toBeGreaterThan(0);
    expect(response.drinks.length).toBeGreaterThan(0);
    expect(response.assistantMessage).toContain('Thăn bò tươi');
  });

  it('nhận diện danh sách nguyên liệu sẵn có trong tủ lạnh (trứng và cà chua)', () => {
    const query = 'tủ lạnh hôm nay có trứng và cà chua';
    const response = parseChefChat(query, mockCatalog, 'qa');

    expect(response.detectedIngredients.some(i => i.id.includes('egg'))).toBe(true);
    expect(response.detectedIngredients.some(i => i.id.includes('tomato'))).toBe(true);
    expect(response.mainDishes.length).toBeGreaterThan(0);
  });

  it('nhận diện số lượng người ăn và nhu cầu calo từ câu chat', () => {
    const query = 'gợi ý bữa tối 4 người ít calo thanh đạm';
    const response = parseChefChat(query, mockCatalog, 'qa');

    expect(response.detectedServings).toBe(4);
    expect(response.detectedMealType).toBe('dinner');
    expect(response.detectedCalorieLevel).toBe('low');
  });

  it('trả về phản hồi trung thực và danh sách rỗng ở chế độ public khi chưa có công thức kiểm duyệt', () => {
    const query = 'hôm nay ăn gì';
    const response = parseChefChat(query, mockCatalog, 'public');

    expect(response.mainDishes).toHaveLength(0);
    expect(response.sideDishes).toHaveLength(0);
    expect(response.drinks).toHaveLength(0);
    expect(response.assistantMessage).toBe('Hiện chưa có công thức kiểm duyệt phù hợp trong danh mục.');
  });
});
