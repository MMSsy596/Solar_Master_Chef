/**
 * @file chefAssistant.ts
 * Bộ xử lý ngôn ngữ tự nhiên và phân loại thực đơn cho Trợ lý Bếp Trưởng (Chef Chat Assistant).
 * Hoạt động hoàn toàn Client-Side, nhanh, bảo mật và thân thiện.
 */

import type { ContractBundle, Recipe, Ingredient } from '../../domain/types';
import { getEligibleRecipes, type RecipeExposure } from '../../domain/recipeEligibility';

export interface ChefChatResponse {
  detectedIngredients: Ingredient[];
  detectedMealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'drink';
  detectedCalorieLevel?: 'low' | 'medium' | 'high';
  detectedServings?: number;
  assistantMessage: string;
  mainDishes: Recipe[];
  sideDishes: Recipe[];
  drinks: Recipe[];
}

// Bảng mapping từ khóa tự nhiên sang ID nguyên liệu trong catalog
const KEYWORD_INGREDIENT_MAP: Array<{ keywords: string[]; ingredientIds: string[] }> = [
  {
    keywords: ['thịt bò', 'bò', 'thăn bò', 'bắp bò'],
    ingredientIds: ['beef-sirloin-raw'],
  },
  {
    keywords: ['thịt ba chỉ', 'ba chỉ', 'ba rọi', 'thịt heo', 'thịt lợn'],
    ingredientIds: ['pork-belly-raw'],
  },
  {
    keywords: ['thịt bằm', 'thịt băm', 'thịt xay', 'nạc xay'],
    ingredientIds: ['pork-mince-raw'],
  },
  {
    keywords: ['thịt gà', 'gà', 'đùi gà', 'ức gà'],
    ingredientIds: ['chicken-thigh-raw'],
  },
  {
    keywords: ['trứng gà', 'trứng vịt', 'trứng'],
    ingredientIds: ['egg-chicken-raw', 'egg-duck-raw'],
  },
  {
    keywords: ['tôm', 'tôm sú', 'tôm thẻ', 'tôm tươi'],
    ingredientIds: ['shrimp-fresh-raw'],
  },
  {
    keywords: ['đậu phụ', 'đậu hũ', 'tàu hũ'],
    ingredientIds: ['tofu-fresh-raw'],
  },
  {
    keywords: ['cà chua'],
    ingredientIds: ['tomato-fresh-raw'],
  },
  {
    keywords: ['rau muống', 'muống'],
    ingredientIds: ['water-spinach-fresh'],
  },
  {
    keywords: ['rau ngót', 'bồ ngót'],
    ingredientIds: ['katuk-fresh'],
  },
  {
    keywords: ['bí đỏ', 'bí ngô'],
    ingredientIds: ['pumpkin-fresh'],
  },
  {
    keywords: ['hành tây'],
    ingredientIds: ['onion-fresh'],
  },
  {
    keywords: ['gừng'],
    ingredientIds: ['ginger-fresh'],
  },
  {
    keywords: ['sả'],
    ingredientIds: ['lemongrass-fresh'],
  },
  {
    keywords: ['đậu xanh'],
    ingredientIds: ['mung-bean-whole-dry'],
  },
  {
    keywords: ['gạo', 'cơm'],
    ingredientIds: ['rice-regular-dry', 'rice-glutinous-dry'],
  },
];

/**
 * Phân tích câu chat của người dùng và trả về gợi ý mâm cơm hoàn chỉnh
 */
export function parseChefChat(
  rawQuery: string,
  catalog: Pick<ContractBundle, 'ingredients' | 'recipes'>,
  exposure?: RecipeExposure
): ChefChatResponse {
  const query = rawQuery.toLowerCase();

  // 1. Nhận diện nguyên liệu
  const matchedIngredientIds = new Set<string>();
  for (const entry of KEYWORD_INGREDIENT_MAP) {
    if (entry.keywords.some(kw => query.includes(kw))) {
      for (const id of entry.ingredientIds) {
        matchedIngredientIds.add(id);
      }
    }
  }

  const detectedIngredients = catalog.ingredients.filter(ing => matchedIngredientIds.has(ing.id));

  // 2. Nhận diện bữa ăn
  let detectedMealType: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'drink' | undefined;
  if (query.includes('sáng')) detectedMealType = 'breakfast';
  else if (query.includes('trưa')) detectedMealType = 'lunch';
  else if (query.includes('tối')) detectedMealType = 'dinner';
  else if (query.includes('ăn nhẹ') || query.includes('vặt') || query.includes('phụ')) detectedMealType = 'snack';
  else if (query.includes('uống') || query.includes('nước') || query.includes('trà')) detectedMealType = 'drink';

  // 3. Nhận diện nhu cầu calo
  let detectedCalorieLevel: 'low' | 'medium' | 'high' | undefined;
  if (query.includes('ít calo') || query.includes('giảm cân') || query.includes('thanh đạm') || query.includes('nhẹ nhàng')) {
    detectedCalorieLevel = 'low';
  } else if (query.includes('nhiều calo') || query.includes('tăng cân') || query.includes('đậm đà')) {
    detectedCalorieLevel = 'high';
  }

  // 4. Nhận diện số người ăn
  let detectedServings: number | undefined;
  const servingsMatch = query.match(/(\d+)\s*(người|suất|phần|khẩu phần)/);
  if (servingsMatch) {
    const val = parseInt(servingsMatch[1], 10);
    if (!isNaN(val) && val > 0 && val <= 20) {
      detectedServings = val;
    }
  }

  // 5. Tìm kiếm và nhóm công thức theo cấu trúc mâm cơm
  const recipes = getEligibleRecipes(catalog.recipes, exposure);

  // Lọc các món có chứa nguyên liệu khớp (nếu có nguyên liệu được nhắc)
  let candidateRecipes = recipes;
  if (matchedIngredientIds.size > 0) {
    candidateRecipes = recipes.filter(r =>
      r.ingredients.some(ing => matchedIngredientIds.has(ing.ingredientId))
    );
  }

  // Món chính: các món mặn, đạm, xào, kho hoặc có chứa nguyên liệu chính
  const mainDishes = candidateRecipes.filter(r => {
    const isDrink = r.mealTypes.includes('drink');
    const isSoupOnly = r.titleVi.toLowerCase().startsWith('canh') || r.titleVi.toLowerCase().startsWith('rau');
    return !isDrink && !isSoupOnly;
  });

  // Món phụ / món canh: các món canh, rau, thanh đạm
  const sideDishes = recipes.filter(r => {
    const isSoupOrVeg = r.titleVi.toLowerCase().includes('canh') || r.titleVi.toLowerCase().includes('rau') || r.titleVi.toLowerCase().includes('đậu phụ');
    return isSoupOrVeg && !mainDishes.some(m => m.id === r.id);
  });

  // Đồ uống: các món loại 'drink' hoặc chè/trà
  const drinks = recipes.filter(r =>
    r.mealTypes.includes('drink') || r.titleVi.toLowerCase().includes('trà') || r.titleVi.toLowerCase().includes('chè')
  );

  // Đảm bảo luôn có gợi ý phong phú nếu danh sách lọc quá hẹp
  if (mainDishes.length === 0) {
    mainDishes.push(...recipes.slice(0, 3));
  }
  if (sideDishes.length === 0) {
    sideDishes.push(...recipes.filter(r => r.titleVi.toLowerCase().includes('canh') || r.titleVi.toLowerCase().includes('rau')).slice(0, 2));
  }
  if (drinks.length === 0) {
    drinks.push(...recipes.filter(r => r.mealTypes.includes('drink')).slice(0, 1));
  }

  // 6. Xây dựng thông điệp trò chuyện thân thiện
  const ingNames = detectedIngredients.map(i => i.nameVi).join(', ');
  let assistantMessage = '';

  if (detectedIngredients.length > 0) {
    assistantMessage = `Bếp Trưởng đã tìm thấy các món thơm ngon từ ${ingNames} cho bạn! Bếp gợi ý một mâm cơm cân bằng dinh dưỡng gồm món chính đậm đà, món canh rau tươi mát và đồ uống thanh nhiệt sau đây:`;
  } else if (detectedMealType && detectedCalorieLevel === 'low') {
    const mealName = detectedMealType === 'breakfast' ? 'bữa sáng' : detectedMealType === 'lunch' ? 'bữa trưa' : detectedMealType === 'dinner' ? 'bữa tối' : 'bữa ăn';
    assistantMessage = `Dạ, Bếp Trưởng gợi ý thực đơn thanh đạm, giàu chất xơ và ít calo cho ${mealName}${detectedServings ? ` (${detectedServings} người)` : ''} giúp bạn giữ dáng và nhẹ bụng:`;
  } else if (detectedMealType) {
    const mealName = detectedMealType === 'breakfast' ? 'bữa sáng' : detectedMealType === 'lunch' ? 'bữa trưa' : detectedMealType === 'dinner' ? 'bữa tối' : 'bữa ăn';
    assistantMessage = `Dạ, Bếp Trưởng gợi ý thực đơn lý tưởng cho ${mealName}${detectedServings ? ` (${detectedServings} người)` : ''} giúp bạn nấu nhanh, trọn vị và đủ chất:`;
  } else if (detectedCalorieLevel === 'low') {
    assistantMessage = `Dạ, Bếp Trưởng đã chọn lọc các món ăn thanh đạm, giàu chất xơ và ít calo giúp bạn giữ dáng và nhẹ bụng:`;
  } else {
    assistantMessage = `Dạ, Bếp Trưởng gửi bạn thực đơn gợi ý được đánh giá cao nhất hôm nay, gồm đầy đủ món chính, canh rau và thức uống kèm:`;
  }

  return {
    detectedIngredients,
    detectedMealType,
    detectedCalorieLevel,
    detectedServings,
    assistantMessage,
    mainDishes: mainDishes.slice(0, 4),
    sideDishes: sideDishes.slice(0, 3),
    drinks: drinks.slice(0, 2),
  };
}
