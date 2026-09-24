import type { Ingredient, Recipe, Source, ContractBundle } from '../domain/types';

import choySum from '../../content/ingredients/choy-sum-fresh.json';
import eggChicken from '../../content/ingredients/egg-chicken-raw.json';
import eggDuck from '../../content/ingredients/egg-duck-raw.json';
import ginger from '../../content/ingredients/ginger-fresh.json';
import lemongrass from '../../content/ingredients/lemongrass-fresh.json';
import mungBean from '../../content/ingredients/mung-bean-whole-dry.json';
import mustardGreens from '../../content/ingredients/mustard-greens-fresh.json';
import riceGlutinous from '../../content/ingredients/rice-glutinous-dry.json';
import riceRegular from '../../content/ingredients/rice-regular-dry.json';
import tomato from '../../content/ingredients/tomato-fresh-raw.json';
import sourcesJson from '../../content/sources.json';

export const defaultIngredients: Ingredient[] = [
  choySum as Ingredient,
  eggChicken as Ingredient,
  eggDuck as Ingredient,
  ginger as Ingredient,
  lemongrass as Ingredient,
  mungBean as Ingredient,
  mustardGreens as Ingredient,
  riceGlutinous as Ingredient,
  riceRegular as Ingredient,
  tomato as Ingredient,
];

export const defaultSources: Source[] = sourcesJson as Source[];

export const fixtureRecipes: Recipe[] = [
  {
    schemaVersion: 1,
    id: 'fixture-egg-tomato',
    titleVi: 'Trứng xào cà chua (Kiểm thử)',
    status: 'fixture',
    sourceIds: ['src-recipe-01'],
    mealTypes: ['lunch', 'dinner'],
    baseServings: 4,
    minServings: 2,
    maxServings: 8,
    prepMinutes: 10,
    cookMinutes: 15,
    requiredEquipment: ['pan', 'bowl', 'chopsticks'],
    ingredients: [
      {
        ingredientId: 'egg-chicken-raw',
        quantity: { value: 4, unit: 'piece' },
        role: 'main',
        required: true,
        scaling: 'linear',
      },
      {
        ingredientId: 'tomato-fresh-raw',
        quantity: { value: 300, unit: 'g' },
        role: 'secondary',
        required: true,
        scaling: 'linear',
      },
    ],
    steps: [
      {
        id: 'prep-egg-tomato',
        titleVi: 'Sơ chế cà chua và đánh trứng',
        instructionVi: 'Rửa sạch cà chua, thái múi cau. Đập trứng vào bát và đánh đều nhẹ tay.',
        dependsOn: [],
        activeMinutes: 10,
        passiveMinutes: 0,
        equipment: ['bowl', 'chopsticks'],
      },
      {
        id: 'cook-egg',
        titleVi: 'Xào trứng vừa chín tới',
        instructionVi: 'Đun nóng chảo, cho trứng vào đảo nhanh tay đến khi đông mềm rồi múc ra đĩa.',
        dependsOn: ['prep-egg-tomato'],
        activeMinutes: 5,
        passiveMinutes: 0,
        equipment: ['pan'],
      },
      {
        id: 'cook-tomato-combine',
        titleVi: 'Xào cà chua và hòa quyện',
        instructionVi: 'Xào cà chua cho mềm và ra nước sệt, cho trứng trở lại chảo đảo đều 1 phút rồi tắt bếp.',
        dependsOn: ['cook-egg'],
        activeMinutes: 10,
        passiveMinutes: 0,
        equipment: ['pan'],
      },
    ],
    nutrition: { status: 'unknown' },
    reviewedBy: null,
    reviewedAt: null,
    safetyReview: null,
  },
  {
    schemaVersion: 1,
    id: 'fixture-rice-mung-soup',
    titleVi: 'Cháo đậu xanh gừng tươi (Kiểm thử)',
    status: 'fixture',
    sourceIds: ['src-recipe-02'],
    mealTypes: ['breakfast', 'snack'],
    baseServings: 4,
    minServings: 2,
    maxServings: 8,
    prepMinutes: 15,
    cookMinutes: 45,
    requiredEquipment: ['pot'],
    ingredients: [
      {
        ingredientId: 'rice-regular-dry',
        quantity: { value: 150, unit: 'g' },
        role: 'main',
        required: true,
        scaling: 'linear',
      },
      {
        ingredientId: 'mung-bean-whole-dry',
        quantity: { value: 80, unit: 'g' },
        role: 'secondary',
        required: true,
        scaling: 'linear',
      },
      {
        ingredientId: 'ginger-fresh',
        quantity: { value: 15, unit: 'g' },
        role: 'secondary',
        required: false,
        scaling: 'linear',
      },
    ],
    steps: [
      {
        id: 'prep-grains',
        titleVi: 'Vo gạo và ngâm đậu xanh',
        instructionVi: 'Vo sạch gạo tẻ và đậu xanh, để ráo nước. Gừng cạo vỏ, thái sợi mỏng.',
        dependsOn: [],
        activeMinutes: 15,
        passiveMinutes: 15,
        equipment: ['pot'],
      },
      {
        id: 'simmer-soup',
        titleVi: 'Nấu chín nhừ cháo và đậu',
        instructionVi: 'Đun sôi nước trong nồi, cho gạo và đậu xanh vào hạ lửa nhỏ ninh đến khi nở bung, cho gừng sợi vào khuấy đều.',
        dependsOn: ['prep-grains'],
        activeMinutes: 15,
        passiveMinutes: 30,
        equipment: ['pot'],
      },
    ],
    nutrition: { status: 'unknown' },
    reviewedBy: null,
    reviewedAt: null,
    safetyReview: null,
  },
  {
    schemaVersion: 1,
    id: 'fixture-mustard-ginger-soup',
    titleVi: 'Canh cải bẹ xanh nấu gừng (Kiểm thử)',
    status: 'fixture',
    sourceIds: ['src-recipe-03'],
    mealTypes: ['lunch', 'dinner'],
    baseServings: 4,
    minServings: 2,
    maxServings: 6,
    prepMinutes: 10,
    cookMinutes: 10,
    requiredEquipment: ['pot'],
    ingredients: [
      {
        ingredientId: 'mustard-greens-fresh',
        quantity: { value: 400, unit: 'g' },
        role: 'main',
        required: true,
        scaling: 'linear',
      },
      {
        ingredientId: 'ginger-fresh',
        quantity: { value: 20, unit: 'g' },
        role: 'secondary',
        required: true,
        scaling: 'linear',
      },
    ],
    steps: [
      {
        id: 'prep-mustard',
        titleVi: 'Rửa và cắt cải, đập dập gừng',
        instructionVi: 'Rửa sạch cải bẹ xanh, cắt khúc vừa ăn. Gừng đập dập.',
        dependsOn: [],
        activeMinutes: 10,
        passiveMinutes: 0,
        equipment: ['pot'],
      },
      {
        id: 'boil-soup',
        titleVi: 'Nấu sôi canh và thả cải',
        instructionVi: 'Đun sôi nước cùng gừng đập dập, cho rau cải vào nấu sôi bùng 2 phút cho chín tới.',
        dependsOn: ['prep-mustard'],
        activeMinutes: 10,
        passiveMinutes: 0,
        equipment: ['pot'],
      },
    ],
    nutrition: { status: 'unknown' },
    reviewedBy: null,
    reviewedAt: null,
    safetyReview: null,
  },
  {
    schemaVersion: 1,
    id: 'fixture-lemongrass-ginger-tea',
    titleVi: 'Trà sả gừng ấm (Đồ uống kiểm thử)',
    status: 'fixture',
    sourceIds: ['src-recipe-04'],
    mealTypes: ['drink', 'snack'],
    baseServings: 2,
    minServings: 1,
    maxServings: 6,
    prepMinutes: 5,
    cookMinutes: 10,
    requiredEquipment: ['pot', 'cup'],
    ingredients: [
      {
        ingredientId: 'lemongrass-fresh',
        quantity: { value: 60, unit: 'g' },
        role: 'main',
        required: true,
        scaling: 'linear',
      },
      {
        ingredientId: 'ginger-fresh',
        quantity: { value: 20, unit: 'g' },
        role: 'secondary',
        required: true,
        scaling: 'linear',
      },
    ],
    steps: [
      {
        id: 'prep-tea-herbs',
        titleVi: 'Đập dập sả và gừng',
        instructionVi: 'Sả bóc bẹ già, cắt khúc đập dập. Gừng rửa sạch đập dập.',
        dependsOn: [],
        activeMinutes: 5,
        passiveMinutes: 0,
        equipment: ['pot'],
      },
      {
        id: 'brew-tea',
        titleVi: 'Đun sôi hãm trà',
        instructionVi: 'Đun sôi 600ml nước cùng sả và gừng trong 5 phút, tắt bếp để ngấm rồi rót ra ly dùng ấm.',
        dependsOn: ['prep-tea-herbs'],
        activeMinutes: 5,
        passiveMinutes: 5,
        equipment: ['pot', 'cup'],
      },
    ],
    nutrition: { status: 'unknown' },
    reviewedBy: null,
    reviewedAt: null,
    safetyReview: null,
  },
];

import { seedIngredients, seedRecipes, seedSelectionTips } from './seedCatalog';

export const allIngredients: Ingredient[] = [
  ...defaultIngredients,
  ...seedIngredients,
];

export const allRecipes: Recipe[] = [
  ...fixtureRecipes,
  ...seedRecipes,
];

export const defaultCatalogBundle: Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'> = {
  ingredients: allIngredients,
  recipes: allRecipes,
  sources: defaultSources,
};

function cyrb53(str: string, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

export const defaultCatalogRevision = `rev-${cyrb53(JSON.stringify(defaultCatalogBundle)).toString(36)}`;

/**
 * Cẩm nang kinh nghiệm chọn mua nguyên liệu tươi sạch và an toàn thực phẩm.
 * Nguồn tham khảo & Provenance: Đúc kết từ kinh nghiệm thực hành sơ chế dân gian của đội ngũ QA / bếp trưởng và tài liệu an toàn vệ sinh thực phẩm cơ bản.
 * Lưu ý: Các mẹo mang tính chất tham khảo thực tế khi đi chợ, không thay thế tiêu chuẩn kiểm định thú y, kiểm dịch thực vật hay y tế chính thức.
 */
export const ingredientSelectionTips: Record<string, string> = {
  ...seedSelectionTips,
  'tomato-fresh-raw': 'Chọn quả màu đỏ tươi đồng đều, vỏ căng mọng, cuống xanh tươi dính chặt vào quả; tránh quả bị dập úng hoặc có đốm đen bất thường.',
  'egg-chicken-raw': 'Vỏ có lớp phấn mỏng mịn màng, cầm chắc tay; lắc nhẹ không nghe tiếng động bên trong; tránh quả vỏ quá bóng vì thường đã bảo quản lâu.',
  'egg-duck-raw': 'Vỏ dày, sạch sẽ, không có vết rạn nứt; sờ vào có cảm giác ram ráp tự nhiên và nặng tay.',
  'choy-sum-fresh': 'Chọn bó rau cải ngồng lá xanh mướt, thân mập tròn giòn, cuống non; tránh bó dập nát hoặc hoa đã nở vàng già.',
  'mustard-greens-fresh': 'Lá xanh tươi nguyên vẹn, cọng cải giòn cứng cáp; không chọn lá úa vàng úng nước hoặc có dấu hiệu dập nhớt.',
  'ginger-fresh': 'Củ gừng già vỏ vân xước tự nhiên, bẻ ra có nhiều xơ và mùi thơm cay nồng nàn; tránh củ mềm nhũn hoặc mọc mầm lạ.',
  'lemongrass-fresh': 'Thân củ sả tròn chắc, các bẹ lá ôm khít xanh tươi, phần gốc trắng ngà; tránh cọng sả khô héo hoặc teo tóp.',
  'mung-bean-whole-dry': 'Hạt đậu xanh tròn đều, mẩy bóng, không bị sâu mọt cắn hoặc có bột vụn bám ở đáy bao bì.',
  'rice-regular-dry': 'Hạt gạo đều đặn, ít gãy vụn, có hương thơm cám gạo tự nhiên thoang thoảng, tuyệt đối không có mùi ẩm mốc.',
  'rice-glutinous-dry': 'Hạt nếp cái tròn căng, màu trắng đục đều, hạt chắc không bị lẫn nhiều hạt lép hay sâu mọt.',
  'fixture-ingredient-a': 'Chọn nguyên liệu tươi mới, nguồn gốc rõ ràng, bảo quản nhiệt độ ngăn mát tiêu chuẩn.',
};

/**
 * Lấy hướng dẫn chọn mua tươi ngon cho nguyên liệu
 */
export function getIngredientSelectionTip(ingredientId: string, ingredientName?: string): string {
  if (ingredientSelectionTips[ingredientId]) {
    return ingredientSelectionTips[ingredientId];
  }
  // Gợi ý chung theo nhóm tên
  const lower = (ingredientName ?? ingredientId).toLowerCase();
  if (lower.includes('bò') || lower.includes('thịt')) {
    return 'Chọn thịt màu đỏ hồng tươi, thớ thịt nhỏ mịn, độ đàn hồi cao (ấn ngón tay vào không để lại vết lõm), mỡ vàng nhạt, không có mùi lạ.';
  }
  if (lower.includes('cá') || lower.includes('hải sản')) {
    return 'Mắt cá trong veo lồi nhẹ, mang đỏ tươi khép chặt, vảy bám chắc vào thân, thịt săn chắc có độ đàn hồi tốt.';
  }
  if (lower.includes('rau') || lower.includes('cải')) {
    return 'Lá xanh tươi tự nhiên, cọng giòn cứng, không bị dập nát úng nước hay có vết sâu bệnh nặng.';
  }
  return 'Ưu tiên nguyên liệu có nguồn gốc rõ ràng, bao bì nguyên vẹn, còn hạn sử dụng và bảo quản đúng chuẩn an toàn thực phẩm.';
}

