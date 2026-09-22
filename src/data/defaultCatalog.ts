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

export const defaultCatalogBundle: Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'> = {
  ingredients: defaultIngredients,
  recipes: fixtureRecipes,
  sources: defaultSources,
};
