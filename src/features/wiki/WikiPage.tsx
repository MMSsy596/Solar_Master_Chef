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
  Sparkles,
  BookOpen,
  Apple,
  ShieldCheck,
  HeartPulse,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import React, { useState, useMemo, useId } from 'react';
import type { Recipe, Ingredient, Source, Unit } from '../../domain/types';
import type { MealType } from '../../domain/recommend';
import { getEligibleRecipes } from '../../domain/recipeEligibility';
import { DishIllustration } from '../../data/dishIllustrations';
import { IngredientIcon } from '../common/IngredientIcon';
import {
  getDishMetadata,
  getIngredientMetadata,
  INGREDIENT_METADATA,
} from '../../data/dishMetadata';

export interface WikiPageProps {
  recipes: readonly Recipe[];
  ingredients: readonly Ingredient[];
  sources: readonly Source[];
  onSelectRecipeForMenu?: (recipeId: string) => void;
}

const normalizeStr = (str: string): string =>
  str.normalize('NFC').toLowerCase().trim();

export const WikiPage: React.FC<WikiPageProps> = ({
  recipes,
  ingredients,
  sources,
  onSelectRecipeForMenu,
}) => {
  const searchInputId = useId();
  const mealSelectId = useId();
  const ingSearchInputId = useId();

  const [activeTab, setActiveTab] = useState<'recipes' | 'ingredients'>('recipes');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedMeal, setSelectedMeal] = useState<string>('all');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);

  // Ingredient dictionary filters
  const [ingSearchTerm, setIngSearchTerm] = useState<string>('');
  const [selectedIngCategory, setSelectedIngCategory] = useState<string>('all');

  const ingredientMap = useMemo(
    () => new Map(ingredients.map(i => [i.id, i])),
    [ingredients]
  );
  const sourceMap = useMemo(
    () => new Map(sources.map(s => [s.id, s])),
    [sources]
  );

  // Combine ingredients prop with any known ingredient metadata entries
  const allDictionaryIngredients = useMemo(() => {
    const list: Ingredient[] = [...ingredients];
    const existingIds = new Set(list.map(i => i.id));
    for (const [id, meta] of Object.entries(INGREDIENT_METADATA)) {
      if (!existingIds.has(id)) {
        list.push({
          schemaVersion: 1,
          id,
          nameVi: meta.nameVi ?? id,
          aliases: [],
          category: meta.category ?? 'other',
          defaultUnit: (meta.canonicalUnit as Unit) ?? 'g',
          allowedUnits: ['g', 'kg'],
          form: 'fresh',
          allergenStatus: 'unknown',
          allergenTags: [],
          purchaseGroupId: 'group-default',
          edibleYield: { kind: 'unknown' },
          nutritionRef: null,
          storageHints: [],
          sourceIds: [],
        });
        existingIds.add(id);
      }
    }
    return list;
  }, [ingredients]);

  // Filter recipes based on environment eligibility
  const eligibleRecipes = useMemo(() => {
    return getEligibleRecipes(recipes as Recipe[]);
  }, [recipes]);

  const filteredRecipes = useMemo(() => {
    const q = normalizeStr(searchTerm);
    return eligibleRecipes.filter(r => {
      if (selectedMeal !== 'all' && !r.mealTypes.includes(selectedMeal as MealType)) {
        return false;
      }
      if (!q) return true;
      const title = normalizeStr(r.titleVi);
      const matchedIngredient = r.ingredients.some(ri => {
        const ing = ingredientMap.get(ri.ingredientId);
        return ing && normalizeStr(ing.nameVi).includes(q);
      });
      return title.includes(q) || matchedIngredient;
    });
  }, [eligibleRecipes, searchTerm, selectedMeal, ingredientMap]);

  const filteredIngredients = useMemo(() => {
    const q = normalizeStr(ingSearchTerm);
    return allDictionaryIngredients.filter(ing => {
      const meta = getIngredientMetadata(ing.id);
      if (selectedIngCategory !== 'all' && ing.category !== selectedIngCategory) {
        return false;
      }
      if (!q) return true;
      const name = normalizeStr(ing.nameVi);
      const benefits = normalizeStr(meta.benefitsVi);
      const herbs = meta.tinhChatDongY
        ? normalizeStr(`${meta.tinhChatDongY.tinhVi} ${meta.tinhChatDongY.tacDung}`)
        : '';
      return name.includes(q) || benefits.includes(q) || herbs.includes(q);
    });
  }, [allDictionaryIngredients, ingSearchTerm, selectedIngCategory]);

  const activeRecipe = useMemo(() => {
    if (!selectedRecipeId) return null;
    return eligibleRecipes.find(r => r.id === selectedRecipeId) ?? null;
  }, [eligibleRecipes, selectedRecipeId]);

  const activeRecipeMeta = useMemo(() => {
    if (!activeRecipe) return null;
    return getDishMetadata(activeRecipe.id);
  }, [activeRecipe]);

  return (
    <div className="flex flex-col w-full p-4 md:p-6 mx-auto max-w-7xl animate-in fade-in duration-500">
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-serif tracking-tight flex items-center gap-2">
            📖 Wiki Công thức Nấu ăn
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">
            Tra cứu công thức chuẩn tiếng Việt, hình ảnh minh họa, hướng dẫn chi tiết và dược tính nguyên liệu.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="inline-flex p-1 bg-muted rounded-xl self-start border border-border">
          <button
            type="button"
            onClick={() => setActiveTab('recipes')}
            className={cn(
              "px-4 py-2 text-sm font-semibold rounded-lg transition-all flex items-center gap-2",
              activeTab === 'recipes'
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <BookOpen size={16} /> Món ăn ({eligibleRecipes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ingredients')}
            className={cn(
              "px-4 py-2 text-sm font-semibold rounded-lg transition-all flex items-center gap-2",
              activeTab === 'ingredients'
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Apple size={16} /> Nguyên liệu & Dược tính ({allDictionaryIngredients.length})
          </button>
        </div>
      </header>

      {activeTab === 'recipes' ? (
        <>
          {/* Search & Filter Bar */}
          <section className="bg-card rounded-2xl p-4 shadow-sm border border-border mb-6 flex flex-wrap gap-4 items-center justify-between">
            <form
              role="search"
              onSubmit={e => e.preventDefault()}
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
                  onChange={e => setSearchTerm(e.target.value)}
                  className="form-control pl-9 w-full text-sm py-2"
                />
              </div>

              <div className="relative">
                <label htmlFor={mealSelectId} className="hidden">
                  Chọn bữa ăn
                </label>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Filter size={16} className="text-muted-foreground" />
                </div>
                <select
                  id={mealSelectId}
                  value={selectedMeal}
                  onChange={e => setSelectedMeal(e.target.value)}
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
          <div className={cn("grid gap-6", activeRecipe ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1")}>
            {/* Recipe List */}
            <div className={cn(activeRecipe ? "lg:col-span-7 xl:col-span-8" : "w-full")}>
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
                      ? 'Bật "Xem Fixtures" để trải nghiệm các công thức đang được kiểm thử QA.'
                      : 'Hãy thử tìm bằng từ khóa khác hoặc bỏ chọn bộ lọc bữa ăn.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  <AnimatePresence>
                    {filteredRecipes.map(r => {
                      const isSelected = selectedRecipeId === r.id;
                      const rMeta = getDishMetadata(r.id);

                      return (
                        <motion.article
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          key={r.id}
                          onClick={() => setSelectedRecipeId(r.id)}
                          className={cn(
                            "p-4 rounded-2xl cursor-pointer shadow-sm transition-all duration-200 border flex flex-col h-full overflow-hidden",
                            isSelected
                              ? "bg-primary/5 border-primary shadow-md ring-1 ring-primary/20"
                              : "bg-card border-border hover:border-primary/40 hover:shadow-md"
                          )}
                        >
                          {/* Recipe Vector Artwork */}
                          <div className="w-full h-32 rounded-xl overflow-hidden mb-3 bg-muted/30 flex items-center justify-center border border-border/40">
                            <DishIllustration recipeId={r.id} className="w-full h-full object-cover" />
                          </div>

                          <div className="flex justify-between items-start mb-2 gap-2">
                            <h3 className={cn("font-bold text-base leading-tight", isSelected ? "text-primary" : "text-foreground")}>
                              {r.titleVi}
                            </h3>
                            {r.status === 'fixture' && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-bold shrink-0">
                                Fixture
                              </span>
                            )}
                            {r.status === 'verified' && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold shrink-0 flex items-center gap-1">
                                <CheckCircle2 size={10} /> Verified
                              </span>
                            )}
                          </div>

                          {/* Health Tags */}
                          {rMeta.healthTags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-3">
                              {rMeta.healthTags.slice(0, 2).map((tag, idx) => (
                                <span
                                  key={idx}
                                  className="text-[10px] bg-primary/10 text-primary font-medium px-2 py-0.5 rounded-full flex items-center gap-1"
                                >
                                  <Sparkles size={8} /> {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground mb-4 mt-auto">
                            <span className="flex items-center gap-1">
                              <Clock size={12} /> {r.cookMinutes}p
                            </span>
                            <span className="flex items-center gap-1">
                              <Users size={12} /> {r.baseServings}
                            </span>
                            <span className="flex items-center gap-1">
                              <Utensils size={12} /> {r.ingredients.length} món
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1 mt-auto pt-3 border-t border-border/50">
                            {r.mealTypes.map(m => (
                              <span key={m} className="text-[10px] bg-muted/60 px-2 py-1 rounded-md text-muted-foreground">
                                {m}
                              </span>
                            ))}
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
                    {/* Header Artwork */}
                    <div className="w-full h-44 rounded-xl overflow-hidden mb-4 bg-muted/30 border border-border/60">
                      <DishIllustration recipeId={activeRecipe.id} className="w-full h-full object-cover" />
                    </div>

                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h2 className="text-xl font-bold text-foreground mb-1">
                          {activeRecipe.titleVi}
                        </h2>
                        <div className="text-xs text-muted-foreground flex items-center gap-2">
                          <Users size={14} /> Khẩu phần: {activeRecipe.baseServings} suất (từ {activeRecipe.minServings}-{activeRecipe.maxServings})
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

                    {/* Flavor & Health Profile */}
                    {activeRecipeMeta && (
                      <div className="mb-4 bg-primary/5 border border-primary/15 rounded-xl p-3 text-xs space-y-1.5">
                        <p className="font-semibold text-primary flex items-center gap-1">
                          <HeartPulse size={14} /> {activeRecipeMeta.flavorProfileVi}
                        </p>
                        <p className="text-muted-foreground leading-relaxed">
                          {activeRecipeMeta.benefitsVi}
                        </p>
                      </div>
                    )}

                    {onSelectRecipeForMenu && (
                      <button
                        type="button"
                        onClick={() => onSelectRecipeForMenu(activeRecipe.id)}
                        className="btn btn-primary w-full flex justify-center items-center gap-2 mb-5 py-2.5 shadow-sm"
                      >
                        <PlusCircle size={18} /> Thêm vào thực đơn
                      </button>
                    )}

                    <div className="overflow-y-auto max-h-[50vh] pr-2 custom-scrollbar">
                      {/* Ingredients section with Icons */}
                      <section className="mb-6">
                        <h3 className="text-sm font-bold text-foreground border-b border-border pb-2 mb-3 flex items-center gap-2">
                          <Utensils size={16} className="text-primary" /> Nguyên liệu cần dùng
                        </h3>
                        <ul className="space-y-2 text-sm text-foreground">
                          {activeRecipe.ingredients.map(ing => {
                            const ingObj = ingredientMap.get(ing.ingredientId);
                            const ingMeta = getIngredientMetadata(ing.ingredientId);
                            return (
                              <li
                                key={ing.ingredientId}
                                className="flex justify-between items-center bg-muted/30 p-2.5 rounded-lg border border-border/40"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <IngredientIcon
                                    ingredientId={ing.ingredientId}
                                    category={ingObj?.category}
                                    size={24}
                                    className="shrink-0 text-primary"
                                  />
                                  <div className="truncate">
                                    <div className="font-medium flex items-center gap-1.5">
                                      <span className="truncate">{ingObj?.nameVi ?? ing.ingredientId}</span>
                                      {ing.role === 'main' && (
                                        <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-full font-bold">
                                          Chính
                                        </span>
                                      )}
                                      {ing.scaling === 'review' && (
                                        <span className="text-[10px] text-red-500 font-semibold">(kiểm tra)</span>
                                      )}
                                    </div>
                                    {ingMeta.benefitsVi && (
                                      <p className="text-[11px] text-muted-foreground truncate">
                                        💡 {ingMeta.benefitsVi}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <span className="text-muted-foreground font-semibold shrink-0 ml-3 text-xs">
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
                                <span className="bg-muted px-2 py-0.5 rounded-md">⏱️ {step.activeMinutes}p</span>
                                {step.passiveMinutes ? (
                                  <span className="bg-muted px-2 py-0.5 rounded-md">⏳ Chờ {step.passiveMinutes}p</span>
                                ) : null}
                                {step.equipment.length > 0 ? (
                                  <span className="bg-muted px-2 py-0.5 rounded-md">🔧 {step.equipment.join(', ')}</span>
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
                        {activeRecipe.sourceIds.map(sId => {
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
        /* Ingredients & Medical Properties Dictionary View */
        <section className="space-y-6 animate-in fade-in duration-300">
          <div className="bg-card rounded-2xl p-4 shadow-sm border border-border flex flex-wrap gap-4 items-center justify-between">
            <div className="relative flex-1 min-w-[260px]">
              <label htmlFor={ingSearchInputId} className="hidden">
                Tìm kiếm nguyên liệu
              </label>
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={16} className="text-muted-foreground" />
              </div>
              <input
                id={ingSearchInputId}
                type="search"
                placeholder="Tìm tên nguyên liệu, công dụng sức khỏe, vị thuốc Đông Y..."
                value={ingSearchTerm}
                onChange={e => setIngSearchTerm(e.target.value)}
                className="form-control pl-9 w-full text-sm py-2"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'meat', label: 'Thịt' },
                { id: 'seafood', label: 'Thủy hải sản' },
                { id: 'vegetable', label: 'Rau củ' },
                { id: 'egg', label: 'Trứng' },
                { id: 'grain', label: 'Ngũ cốc' },
                { id: 'spice', label: 'Gia vị' },
              ].map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedIngCategory(cat.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
                    selectedIngCategory === cat.id
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredIngredients.map(ing => {
              const meta = getIngredientMetadata(ing.id);

              return (
                <article
                  key={ing.id}
                  className="bg-card rounded-2xl p-5 border border-border hover:border-primary/40 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                        <IngredientIcon ingredientId={ing.id} category={ing.category} size={28} />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-foreground leading-tight">{ing.nameVi}</h3>
                        {meta.scientificName && (
                          <p className="text-xs italic text-muted-foreground">{meta.scientificName}</p>
                        )}
                        <span className="inline-block mt-1 text-[10px] bg-muted px-2 py-0.5 rounded-md font-semibold text-muted-foreground">
                          {ing.category} · Đơn vị: {ing.defaultUnit}
                        </span>
                      </div>
                    </div>

                    {/* Health Benefits */}
                    <div className="mb-3 space-y-1">
                      <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                        <HeartPulse size={14} className="text-rose-500" /> Công dụng sức khỏe
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {meta.benefitsVi}
                      </p>
                      {meta.nutritionTags && meta.nutritionTags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {meta.nutritionTags.map((tag, i) => (
                            <span
                              key={i}
                              className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-md font-medium"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Traditional Medicine (Đông Y) */}
                    {meta.tinhChatDongY && (
                      <div className="mb-3 p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 text-xs">
                        <p className="font-bold text-amber-900 dark:text-amber-200 mb-1 flex items-center gap-1">
                          🌿 Dược tính Y học Cổ truyền
                        </p>
                        <p className="text-amber-800/90 dark:text-amber-300/90">
                          <span className="font-medium">Tính vị:</span> {meta.tinhChatDongY.tinhVi} ·{' '}
                          <span className="font-medium">Quy kinh:</span> {meta.tinhChatDongY.quyKinh}
                        </p>
                        <p className="text-amber-800/80 dark:text-amber-300/80 mt-1">
                          <span className="font-medium">Chủ trị:</span> {meta.tinhChatDongY.tacDung}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Buying & Storage Tips */}
                  <div className="pt-3 border-t border-border/60 text-xs space-y-1.5 text-muted-foreground mt-2">
                    <p className="flex items-start gap-1">
                      <ShieldCheck size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-foreground">Chọn mua:</strong> {meta.chonMuaTip}
                      </span>
                    </p>
                    <p className="flex items-start gap-1">
                      <Clock size={14} className="text-blue-500 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-foreground">Bảo quản:</strong> {meta.baoQuanTip}
                      </span>
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
