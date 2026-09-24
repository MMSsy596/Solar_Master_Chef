import { describe, it, expect } from 'vitest';
import { parseChefChat, type ChefChatResponse } from '../../../src/features/chat/chefAssistant';
import { ingredient, recipe } from '../../fixtures/contract';
import type { ContractBundle, Ingredient, Recipe } from '../../../src/domain/types';

const makeIngredient = (id: string, nameVi: string): Ingredient => ({
  ...(structuredClone(ingredient) as Ingredient),
  id,
  nameVi,
  aliases: [],
  purchaseGroupId: id,
  sourceIds: [],
});

const mockBeefIngredient = makeIngredient('beef-sirloin-raw', 'Thăn bò tươi');
const mockEggIngredient = makeIngredient('egg-chicken-raw', 'Trứng gà');
const mockTomatoIngredient = makeIngredient('tomato-fresh-raw', 'Cà chua');

const makeRecipe = (overrides: Partial<Recipe>): Recipe => ({
  ...(structuredClone(recipe) as Recipe),
  ...overrides,
  status: 'fixture',
  sourceIds: [],
  reviewedBy: null,
  reviewedAt: null,
  safetyReview: null,
});

const mockBeefRecipe = makeRecipe({
  id: 'fixture-beef-stir-fry',
  titleVi: 'Bò xào hành tây (Kiểm thử)',
  mealTypes: ['lunch', 'dinner'],
  ingredients: [{
    ingredientId: 'beef-sirloin-raw',
    quantity: { value: 200, unit: 'g' },
    role: 'main',
    required: true,
    scaling: 'linear',
  }],
  nutrition: { status: 'complete', kcalPerServing: 300 },
});

const mockSideRecipe = makeRecipe({
  id: 'fixture-side-soup',
  titleVi: 'Canh rau kiểm thử',
  mealTypes: ['lunch', 'dinner'],
});

const mockDrinkRecipe = makeRecipe({
  id: 'fixture-test-drink',
  titleVi: 'Trà kiểm thử',
  mealTypes: ['drink'],
});

const mockCatalog: Pick<ContractBundle, 'ingredients' | 'recipes'> = {
  ingredients: [mockBeefIngredient, mockEggIngredient, mockTomatoIngredient],
  recipes: [mockBeefRecipe, mockSideRecipe, mockDrinkRecipe],
};

describe('Chef Assistant - Natural Language Chat Parser', () => {
  it('nhận diện chính xác yêu cầu tìm món có thịt bò và trả về món chính, món phụ, đồ uống ở chế độ QA', () => {
    const query = 'hôm nay mình muốn ăn thịt bò';
    const response: ChefChatResponse = parseChefChat(query, mockCatalog, 'qa');

    expect(response.detectedIngredients).toContainEqual(expect.objectContaining({ id: 'beef-sirloin-raw' }));
    expect(response.mainDishes.some(r => r.id === 'fixture-beef-stir-fry')).toBe(true);
    expect(response.sideDishes.some(r => r.id === 'fixture-side-soup')).toBe(true);
    expect(response.drinks.some(r => r.id === 'fixture-test-drink')).toBe(true);
    expect(response.assistantMessage).toContain('Thăn bò tươi');
  });

  it('nhận diện danh sách nguyên liệu sẵn có trong tủ lạnh (trứng và cà chua)', () => {
    const response = parseChefChat('tủ lạnh hôm nay có trứng và cà chua', mockCatalog, 'qa');
    expect(response.detectedIngredients.some(i => i.id === 'egg-chicken-raw')).toBe(true);
    expect(response.detectedIngredients.some(i => i.id === 'tomato-fresh-raw')).toBe(true);
  });

  it('nhận diện số lượng người ăn và nhu cầu calo từ câu chat', () => {
    const response = parseChefChat('gợi ý bữa tối 4 người ít calo thanh đạm', mockCatalog, 'qa');
    expect(response.detectedServings).toBe(4);
    expect(response.detectedMealType).toBe('dinner');
    expect(response.detectedCalorieLevel).toBe('low');
  });

  it('trả về phản hồi trung thực và danh sách rỗng ở chế độ public khi chưa có công thức kiểm duyệt', () => {
    const response = parseChefChat('hôm nay ăn gì', mockCatalog, 'public');
    expect(response.mainDishes).toHaveLength(0);
    expect(response.sideDishes).toHaveLength(0);
    expect(response.drinks).toHaveLength(0);
    expect(response.assistantMessage).toBe('Hiện chưa có công thức kiểm duyệt phù hợp trong danh mục.');
  });
});
