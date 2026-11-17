import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  Clock,
  Users,
  Utensils,
  X,
  PlusCircle,
  CheckCircle2,
  BookOpen,
  PackageCheck,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import React, { useState, useMemo, useId } from 'react';
import type { Recipe, Ingredient, Source } from '../../domain/types';
import type { MealType } from '../../domain/recommend';
import { getEligibleRecipes } from '../../domain/recipeEligibility';
import { DishIllustration } from '../../data/dishIllustrations';
import { getDishMetadata } from '../../data/dishMetadata';
import { IngredientIcon } from '../common/IngredientIcon';

export interface WikiPageProps {
  recipes: readonly Recipe[];
  ingredients: readonly Ingredient[];
  sources: readonly Source[];
  onSelectRecipeForMenu?: (recipeId: string) => void;
}

const normalizeStr = (str: string): string =>
  str.normalize('NFC').toLowerCase().trim();

const CATEGORY_LABELS_VI: Record<string, string> = {
  meat: 'Thịt & Gia cầm',
  seafood: 'Thủy hải sản',
  'plant-protein': 'Đạm thực vật',
  vegetable: 'Rau củ & Nấm',
  allium: 'Hành tỏi & Gia vị tươi',
  carb: 'Ngũ cốc & Tinh bột',
  fruit: 'Trái cây',
  drink: 'Đồ uống',
  seasoning: 'Gia vị bếp',
  egg: 'Trứng',
  herb: 'Rau thơm & Gia vị tươi',
  legume: 'Đậu hạt',
  grain: 'Ngũ cốc',
};

export const WikiPage: React.FC<WikiPageProps> = ({
  recipes,
  ingredients,
  sources,
  onSelectRecipeForMenu,
}) => {
  const searchInputId = useId();
  const mealSelectId = useId();
  const ingSearchInputId = useId();
  const ingCategorySelectId = useId();

  const [activeTab, setActiveTab] = useState<'recipes' | 'ingredients'>('recipes');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedMeal, setSelectedMeal] = useState<string>('all');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);

  const [ingSearchTerm, setIngSearchTerm] = useState<string>('');
  const [selectedIngCategory, setSelectedIngCategory] = useState<string>('all');

  const ingredientMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );
  const sourceMap = useMemo(
    () => new Map(sources.map((s) => [s.id, s])),
    [sources],
  );

  // Filter recipes strictly by environment eligibility (fail-closed in public mode)
  const eligibleRecipes = useMemo(() => {
    return getEligibleRecipes(recipes as Recipe[]);
  }, [recipes]);

  const filteredRecipes = useMemo(() => {
    const q = normalizeStr(searchTerm);
    return eligibleRecipes.filter((r) => {
      if (selectedMeal !== 'all' && !r.mealTypes.includes(selectedMeal as MealType)) {
        return false;
      }
      if (!q) return true;
      const title = normalizeStr(r.titleVi);
      const matchedIngredient = r.ingredients.some((ri) => {
        const ing = ingredientMap.get(ri.ingredientId);
        return ing && normalizeStr(ing.nameVi).includes(q);
      });
      return title.includes(q) || matchedIngredient;
    });
  }, [eligibleRecipes, searchTerm, selectedMeal, ingredientMap]);

  // WIKI_SEED_METADATA_SAFETY_R1 (C): Derive actionable dictionary strictly from authoritative `ingredients` prop
  const availableCategories = useMemo(() => {
    return Array.from(new Set(ingredients.map((i) => i.category))).sort();
  }, [ingredients]);

  const filteredIngredients = useMemo(() => {
    const q = normalizeStr(ingSearchTerm);
    return ingredients.filter((ing) => {
      if (selectedIngCategory !== 'all' && ing.category !== selectedIngCategory) {
        return false;
      }
      if (!q) return true;
      if (normalizeStr(ing.nameVi).includes(q)) return true;
      if (normalizeStr(ing.id).includes(q)) return true;
      return ing.aliases.some((alias) => normalizeStr(alias).includes(q));
    });
  }, [ingredients, ingSearchTerm, selectedIngCategory]);

  const activeRecipe = useMemo(() => {
    if (!selectedRecipeId) return null;
    return eligibleRecipes.find((r) => r.id === selectedRecipeId) ?? null;
  }, [eligibleRecipes, selectedRecipeId]);

  const activeDishMeta = useMemo(
    () => (activeRecipe ? getDishMetadata(activeRecipe.id) : null),
    [activeRecipe],
  );

  return (
    <div className="flex flex-col w-full p-4 md:p-6 mx-auto max-w-7xl animate-in fade-in duration-500">
      <header className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-serif tracking-tight flex items-center gap-2">
            📖 Wiki Công thức Nấu ăn
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">
            Tra cứu công thức đã duyệt, hướng dẫn từng bước và từ điển nguyên liệu chuẩn hóa.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chế độ xem Wiki"
          className="inline-flex bg-muted p-1 rounded-xl border border-border self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'recipes'}
            onClick={() => setActiveTab('recipes')}
            className={cn(
              'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5',
              activeTab === 'recipes'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <BookOpen size={14} /> Món ăn ({eligibleRecipes.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ingredients'}
            onClick={() => setActiveTab('ingredients')}
            className={cn(
              'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5',
              activeTab === 'ingredients'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <PackageCheck size={14} /> Từ điển nguyên liệu ({ingredients.length})
          </button>
        </div>
      </header>

      {activeTab === 'recipes' ? (
        <>
          {/* Search & Filter Bar */}
          <section className="bg-card rounded-2xl p-4 shadow-sm border border-border mb-6 flex flex-wrap gap-4 items-center justify-between">
            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="flex gap-3 flex-1 flex-wrap min-w-[280px]"
            >
              <div className="relative flex-1 min-w-[200px]">
                <label htmlFor={searchInputId} className="hidden">
                  Tìm kiếm công thức
                </label>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={16} className="text-muted-foreground" />
                </div>
                <input
                  id={searchInputId}
                  type="search"
                  placeholder="Tìm món, nguyên liệu..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="form-control pl-9 w-full text-sm py-2"
                />
              </div>

<<<<<<< HEAD
              <div className="relative">
                <label htmlFor={mealSelectId} className="hidden">
                  Chọn bữa ăn
                </label>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Filter size={16} className="text-muted-foreground" />
=======
                {onSelectRecipeForMenu && (
                  <button
                    type="button"
                    onClick={() => onSelectRecipeForMenu(activeRecipe.id)}
                    className="btn btn-primary w-full flex justify-center items-center gap-2 mb-6 py-2.5 shadow-sm"
                  >
                    <PlusCircle size={18} /> Thêm vào thực đơn
                  </button>
                )}

                <div className="overflow-y-auto max-h-[60vh] pr-2 custom-scrollbar">
                  {/* Ingredients section */}
                  <section className="mb-6">
                    <h3 className="text-sm font-bold text-foreground border-b border-border pb-2 mb-3 flex items-center gap-2">
                      <Utensils size={16} className="text-primary"/> Nguyên liệu cần dùng
                    </h3>
                    <ul className="space-y-2 text-sm text-foreground">
                      {activeRecipe.ingredients.map(ing => {
                        const ingObj = ingredientMap.get(ing.ingredientId);
                        return (
                          <li key={ing.ingredientId} className="flex justify-between items-center bg-muted/30 p-2 rounded-lg gap-2">
                            <span className="font-medium inline-flex items-center gap-2">
                              <IngredientIcon
                                ingredientId={ing.ingredientId}
                                category={ingObj?.category}
                                size="small"
                              />
                              <span>
                                {ingObj?.nameVi ?? ing.ingredientId}
                                {ing.role === 'main' && <span className="text-[10px] ml-1 bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-full">Chính</span>}
                                {ing.scaling === 'review' && <span className="text-[10px] ml-1 text-red-500">(kiểm tra)</span>}
                              </span>
                            </span>
                            <span className="text-muted-foreground font-semibold shrink-0 ml-4">
                              {ing.quantity.value} {ing.quantity.unit}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </section>

                  {/* Steps section */}
                  <section className="mb-6">
                    <h3 className="text-sm font-bold text-foreground border-b border-border pb-2 mb-3 flex items-center gap-2">
                      <Clock size={16} className="text-primary"/> Các bước thực hiện
                    </h3>
                    <div className="space-y-4">
                      {activeRecipe.steps.map((step, idx) => (
                        <div key={step.id} className="relative pl-6">
                          {/* Step number indicator */}
                          <div className="absolute left-0 top-0.5 w-4 h-4 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[10px] font-bold">
                            {idx + 1}
                          </div>
                          <div className="font-bold text-sm text-foreground">{step.titleVi}</div>
                          {step.instructionVi && <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{step.instructionVi}</p>}
                          <div className="mt-2 text-xs text-muted-foreground flex flex-wrap gap-2">
                            <span className="bg-muted px-2 py-0.5 rounded-md">⏱️ {step.activeMinutes}p</span>
                            {step.passiveMinutes ? <span className="bg-muted px-2 py-0.5 rounded-md">⏳ Chờ {step.passiveMinutes}p</span> : null}
                            {step.equipment.length > 0 ? <span className="bg-muted px-2 py-0.5 rounded-md">🔧 {step.equipment.join(', ')}</span> : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
>>>>>>> feat/CODEX-ingredient-icon-integration
                </div>
                <select
                  id={mealSelectId}
                  value={selectedMeal}
                  onChange={(e) => setSelectedMeal(e.target.value)}
                  className="form-control pl-9 text-sm py-2"
                >
                  <option value="all">Tất cả bữa ăn</option>
                  <option value="breakfast">Bữa sáng</option>
                  <option value="lunch">Bữa trưa</option>
                  <option value="dinner">Bữa tối</option>
                  <option value="snack">Ăn nhẹ</option>
                  <option value="drink">Đồ uống</option>
                </select>
              </div>
            </form>
          </section>

          {/* Main Content Layout */}
          <div className={cn('grid gap-6', activeRecipe ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1')}>
            {/* Recipe List */}
            <div className={cn(activeRecipe ? 'lg:col-span-7 xl:col-span-8' : 'w-full')}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-foreground">
                  Danh sách món ăn ({filteredRecipes.length})
                </h2>
              </div>

              {filteredRecipes.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground bg-muted/30 rounded-2xl border border-dashed border-border flex flex-col items-center gap-2">
                  <Search size={40} className="text-muted-foreground/50 mb-2" />
                  <p className="text-base font-bold text-foreground">
                    {eligibleRecipes.length === 0
                      ? 'Chưa có công thức chính thức.'
                      : 'Không tìm thấy kết quả.'}
                  </p>
                  <p className="text-sm max-w-md mx-auto">
                    {eligibleRecipes.length === 0
                      ? 'Danh mục công khai hiện chưa có công thức vượt qua cổng kiểm duyệt an toàn thực phẩm và bản quyền.'
                      : 'Hãy thử tìm bằng từ khóa khác hoặc bỏ chọn bộ lọc bữa ăn.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  <AnimatePresence>
                    {filteredRecipes.map((r) => {
                      const isSelected = selectedRecipeId === r.id;
                      const dishMeta = getDishMetadata(r.id);
                      return (
                        <motion.article
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          key={r.id}
                          onClick={() => setSelectedRecipeId(r.id)}
                          className={cn(
                            'rounded-2xl cursor-pointer shadow-sm transition-all duration-200 border flex flex-col h-full overflow-hidden',
                            isSelected
                              ? 'bg-primary/5 border-primary shadow-md ring-1 ring-primary/20'
                              : 'bg-card border-border hover:border-primary/40 hover:shadow-md',
                          )}
                        >
                          <div className="h-32 w-full bg-muted/40 border-b border-border/50 flex items-center justify-center p-2">
                            <DishIllustration recipeId={r.id} className="w-full h-full object-contain" />
                          </div>

                          <div className="p-4 flex flex-col flex-1">
                            <div className="flex justify-between items-start mb-2 gap-2">
                              <h3
                                className={cn(
                                  'font-bold text-base leading-tight',
                                  isSelected ? 'text-primary' : 'text-foreground',
                                )}
                              >
                                {r.titleVi}
                              </h3>
                              {r.status === 'fixture' && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-bold shrink-0">
                                  Fixture
                                </span>
                              )}
                              {r.status === 'draft' && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold shrink-0">
                                  Draft QA
                                </span>
                              )}
                              {(r.status === 'verified' || r.status === 'published') && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold shrink-0 flex items-center gap-1">
                                  <CheckCircle2 size={10} /> Verified
                                </span>
                              )}
                            </div>

                            {dishMeta.flavorProfileVi && (
                              <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                                {dishMeta.flavorProfileVi}
                              </p>
                            )}

                            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground mb-3 mt-auto">
                              <span className="flex items-center gap-1">
                                <Clock size={12} /> {r.cookMinutes}p
                              </span>
                              <span className="flex items-center gap-1">
                                <Users size={12} /> {r.baseServings}
                              </span>
                              <span className="flex items-center gap-1">
                                <Utensils size={12} /> {r.ingredients.length} nguyên liệu
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-1 pt-3 border-t border-border/50">
                              {r.mealTypes.map((m) => (
                                <span
                                  key={m}
                                  className="text-[10px] bg-muted/60 px-2 py-1 rounded-md text-muted-foreground"
                                >
                                  {m}
                                </span>
                              ))}
                            </div>
                          </div>
                        </motion.article>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Recipe Detail Drawer/Card */}
            <AnimatePresence>
              {activeRecipe && (
                <motion.aside
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
                  className="lg:col-span-5 xl:col-span-4"
                >
                  <div className="bg-card rounded-2xl p-5 shadow-lg border border-border sticky top-24">
                    <div className="h-36 w-full bg-muted/30 rounded-xl border border-border/50 mb-4 p-2 flex items-center justify-center">
                      <DishIllustration recipeId={activeRecipe.id} className="w-full h-full object-contain" />
                    </div>

                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h2 className="text-xl font-bold text-foreground mb-1">
                          {activeRecipe.titleVi}
                        </h2>
                        <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-2">
                          <span className="flex items-center gap-1">
                            <Users size={14} /> Khẩu phần: {activeRecipe.baseServings} suất (từ{' '}
                            {activeRecipe.minServings}-{activeRecipe.maxServings})
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedRecipeId(null)}
                        className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        title="Đóng chi tiết"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    {activeDishMeta?.flavorProfileVi && (
                      <p className="text-xs text-muted-foreground bg-muted/40 p-2.5 rounded-xl border border-border mb-3">
                        {activeDishMeta.flavorProfileVi}
                      </p>
                    )}

                    <div className="text-[11px] text-muted-foreground bg-muted/30 px-3 py-2 rounded-lg border border-border/60 mb-4 flex items-center justify-between">
                      <span>Dinh dưỡng:</span>
                      <span className="font-semibold text-foreground">
                        {activeRecipe.nutrition.status === 'complete' &&
                        typeof activeRecipe.nutrition.kcalPerServing === 'number'
                          ? `${activeRecipe.nutrition.kcalPerServing} kcal / suất (đã kiểm định)`
                          : 'Chưa kiểm định (unknown)'}
                      </span>
                    </div>

                    {onSelectRecipeForMenu && (
                      <button
                        type="button"
                        onClick={() => onSelectRecipeForMenu(activeRecipe.id)}
                        className="btn btn-primary w-full flex justify-center items-center gap-2 mb-6 py-2.5 shadow-sm"
                      >
                        <PlusCircle size={18} /> Thêm vào thực đơn
                      </button>
                    )}

                    <div className="overflow-y-auto max-h-[55vh] pr-2 custom-scrollbar">
                      {/* Ingredients section */}
                      <section className="mb-6">
                        <h3 className="text-sm font-bold text-foreground border-b border-border pb-2 mb-3 flex items-center gap-2">
                          <Utensils size={16} className="text-primary" /> Nguyên liệu cần dùng
                        </h3>
                        <ul className="space-y-2 text-sm text-foreground">
                          {activeRecipe.ingredients.map((ing) => {
                            const ingObj = ingredientMap.get(ing.ingredientId);
                            return (
                              <li
                                key={ing.ingredientId}
                                className="flex justify-between items-center bg-muted/30 p-2 rounded-lg gap-2"
                              >
                                <span className="font-medium inline-flex items-center gap-2">
                                  <IngredientIcon
                                    ingredientId={ing.ingredientId}
                                    category={ingObj?.category}
                                    size="small"
                                  />
                                  <span>
                                    {ingObj?.nameVi ?? ing.ingredientId}
                                    {ing.role === 'main' && (
                                      <span className="text-[10px] ml-1 bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-full">
                                        Chính
                                      </span>
                                    )}
                                    {ing.scaling === 'review' && (
                                      <span className="text-[10px] ml-1 text-red-500">(kiểm tra)</span>
                                    )}
                                  </span>
                                </span>
                                <span className="text-muted-foreground font-semibold shrink-0 ml-4">
                                  {ing.quantity.value} {ing.quantity.unit}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </section>

                      {/* Steps section */}
                      <section className="mb-6">
                        <h3 className="text-sm font-bold text-foreground border-b border-border pb-2 mb-3 flex items-center gap-2">
                          <Clock size={16} className="text-primary" /> Các bước thực hiện
                        </h3>
                        <div className="space-y-4">
                          {activeRecipe.steps.map((step, idx) => (
                            <div key={step.id} className="relative pl-6">
                              <div className="absolute left-0 top-0.5 w-4 h-4 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[10px] font-bold">
                                {idx + 1}
                              </div>
                              <div className="font-bold text-sm text-foreground">{step.titleVi}</div>
                              {step.instructionVi && (
                                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                                  {step.instructionVi}
                                </p>
                              )}
                              <div className="mt-2 text-xs text-muted-foreground flex flex-wrap gap-2">
                                <span className="bg-muted px-2 py-0.5 rounded-md">
                                  ⏱️ {step.activeMinutes}p
                                </span>
                                {step.passiveMinutes ? (
                                  <span className="bg-muted px-2 py-0.5 rounded-md">
                                    ⏳ Chờ {step.passiveMinutes}p
                                  </span>
                                ) : null}
                                {step.equipment.length > 0 ? (
                                  <span className="bg-muted px-2 py-0.5 rounded-md">
                                    🔧 {step.equipment.join(', ')}
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>

                    {/* Source Reference */}
                    {activeRecipe.sourceIds.length > 0 && (
                      <footer className="mt-4 pt-3 border-t border-border text-xs text-muted-foreground">
                        <span className="font-semibold">Nguồn: </span>
                        {activeRecipe.sourceIds.map((sId) => {
                          const src = sourceMap.get(sId);
                          return (
                            <span key={sId} className="mr-2 italic">
                              {src?.title ?? sId}
                            </span>
                          );
                        })}
                      </footer>
                    )}
                  </div>
                </motion.aside>
              )}
            </AnimatePresence>
          </div>
        </>
      ) : (
        /* Authoritative Canonical Ingredient Dictionary Tab */
        <section aria-label="Từ điển nguyên liệu chuẩn hóa">
          <div className="bg-card rounded-2xl p-4 shadow-sm border border-border mb-6 flex flex-wrap gap-4 items-center justify-between">
            <div className="relative flex-1 min-w-[200px]">
              <label htmlFor={ingSearchInputId} className="sr-only">
                Tìm nguyên liệu chuẩn
              </label>
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={16} className="text-muted-foreground" />
              </div>
              <input
                id={ingSearchInputId}
                type="search"
                placeholder="Tìm tên nguyên liệu, tên gọi khác..."
                value={ingSearchTerm}
                onChange={(e) => setIngSearchTerm(e.target.value)}
                className="form-control pl-9 w-full text-sm py-2"
              />
            </div>

            <div>
              <label htmlFor={ingCategorySelectId} className="sr-only">
                Nhóm nguyên liệu
              </label>
              <select
                id={ingCategorySelectId}
                value={selectedIngCategory}
                onChange={(e) => setSelectedIngCategory(e.target.value)}
                className="form-control text-sm py-2"
              >
                <option value="all">Tất cả nhóm ({ingredients.length})</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS_VI[cat] ?? cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredIngredients.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground bg-muted/30 rounded-2xl border border-dashed border-border">
              Không tìm thấy nguyên liệu khớp bộ lọc trong danh mục chuẩn.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredIngredients.map((ing) => (
                <article
                  key={ing.id}
                  data-testid={`canonical-ingredient-${ing.id}`}
                  className="bg-card border border-border rounded-2xl p-4 shadow-sm flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <IngredientIcon
                        ingredientId={ing.id}
                        category={ing.category}
                        size="default"
                      />
                      <div>
                        <h3 className="font-bold text-base text-foreground">{ing.nameVi}</h3>
                        {ing.aliases.length > 0 && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Tên khác: {ing.aliases.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-semibold shrink-0">
                      {CATEGORY_LABELS_VI[ing.category] ?? ing.category}
                    </span>
                  </div>

                  <dl className="grid grid-cols-2 gap-2 text-xs bg-muted/30 p-2.5 rounded-xl border border-border/50">
                    <div>
                      <dt className="text-muted-foreground">Đơn vị chuẩn:</dt>
                      <dd className="font-semibold text-foreground">
                        {ing.defaultUnit} ({ing.allowedUnits.join(', ')})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Dạng mua:</dt>
                      <dd className="font-semibold text-foreground">{ing.form}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-muted-foreground">Dị ứng:</dt>
                      <dd className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
                        {ing.allergenStatus === 'unknown' ? (
                          <span className="inline-flex items-center gap-1 text-amber-700">
                            <AlertTriangle size={12} /> Chưa xác minh đầy đủ (unknown)
                            {ing.allergenTags.length > 0
                              ? ` · cảnh báo sơ bộ: ${ing.allergenTags.join(', ')}`
                              : ''}
                          </span>
                        ) : ing.allergenTags.length > 0 ? (
                          <span>Có chứa: {ing.allergenTags.join(', ')}</span>
                        ) : (
                          <span>Đã rà soát</span>
                        )}
                      </dd>
                    </div>
                  </dl>

                  {ing.storageHints.length > 0 && (
                    <div className="text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">Bảo quản: </span>
                      {ing.storageHints.join('; ')}
                    </div>
                  )}

                  {ing.sourceIds.length > 0 && (
                    <div className="text-[11px] text-muted-foreground pt-2 border-t border-border/50 mt-auto">
                      <span className="font-semibold">Nguồn đối chiếu: </span>
                      {ing.sourceIds
                        .map((sid) => sourceMap.get(sid)?.title ?? sid)
                        .join(', ')}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
