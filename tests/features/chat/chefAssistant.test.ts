import { describe, it, expect } from 'vitest';
import { parseChefChat, type ChefChatResponse } from '../../../src/features/chat/chefAssistant';
import { defaultCatalogBundle } from '../../../src/data/defaultCatalog';
import type { ContractBundle } from '../../../src/domain/types';

const mockCatalog: Pick<ContractBundle, 'ingredients' | 'recipes'> = {
  ingredients: [
    ...defaultCatalogBundle.ingredients,
    {
      id: 'beef-sirloin-raw',
      nameVi: 'Thăn bò tươi',
      defaultUnit: 'g',
      kcalPerServing: 200,
      macros: { protein: 20, fat: 10, carbs: 0 },
      form: 'solid',
      allergen: false
    }
  ],
  recipes: [
    ...defaultCatalogBundle.recipes,
    {
      schemaVersion: 1,
      id: 'fixture-beef-stir-fry',
      titleVi: 'Bò xào hành tây (Kiểm thử)',
      status: 'fixture',
      sourceIds: [],
      mealTypes: ['lunch', 'dinner'],
      steps: [],
      ingredients: [{ ingredientId: 'beef-sirloin-raw', quantity: { value: 200, unit: 'g' } }],
      baseServings: 2,
      equipment: [],
      kcalPerServing: 300,
      macrosPerServing: { protein: 30, fat: 15, carbs: 10 },
      author: 'system',
      createdAt: '2026-09-24T00:00:00Z',
      updatedAt: '2026-09-24T00:00:00Z'
    }
  ]
};

describe('Chef Assistant - Natural Language Chat Parser', () => {
  it('nhận diện chính xác yêu cầu tìm món có thịt bò và trả về món chính, món phụ, đồ uống', () => {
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
    expect(response.assistantMessage).toContain('bò');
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
});
