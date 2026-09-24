import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Clock, Users, Utensils, X, PlusCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import React, { useState, useMemo, useId } from 'react';
import type { Recipe, Ingredient, Source } from '../../domain/types';
import type { MealType } from '../../domain/recommend';

export interface WikiPageProps {
  recipes: readonly Recipe[];
  ingredients: readonly Ingredient[];
  sources: readonly Source[];
  onSelectRecipeForMenu?: (recipeId: string) => void;
  allowFixtures?: boolean;
}

const normalizeStr = (str: string): string =>
  str.normalize('NFC').toLowerCase().trim();

export const WikiPage: React.FC<WikiPageProps> = ({
  recipes,
  ingredients,
  sources,
  onSelectRecipeForMenu,
  allowFixtures = true,
}) => {
  const searchInputId = useId();
  const mealSelectId = useId();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedMeal, setSelectedMeal] = useState<string>('all');
  const [showFixtures, setShowFixtures] = useState<boolean>(allowFixtures);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);

  const ingredientMap = useMemo(
    () => new Map(ingredients.map(i => [i.id, i])),
    [ingredients]
  );
  const sourceMap = useMemo(
    () => new Map(sources.map(s => [s.id, s])),
    [sources]
  );

  // Filter recipes:
  // Strictly only show status === 'verified' | 'published' (public)
  // or 'fixture' when showFixtures is true.
  const eligibleRecipes = useMemo(() => {
    return recipes.filter(r => {
      if (r.status === 'verified' || r.status === 'published') return true;
      if (showFixtures && r.status === 'fixture') return true;
      return false;
    });
  }, [recipes, showFixtures]);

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

  const activeRecipe = useMemo(() => {
    if (!selectedRecipeId) return null;
    return eligibleRecipes.find(r => r.id === selectedRecipeId) ?? null;
  }, [eligibleRecipes, selectedRecipeId]);

  return (
    <div className="flex flex-col w-full p-4 md:p-6 mx-auto max-w-7xl animate-in fade-in duration-500">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-foreground font-serif tracking-tight flex items-center gap-2">
          📖 Wiki Công thức Nấu ăn
        </h1>
        <p className="mt-1 text-muted-foreground text-sm">
          Tra cứu công thức chuẩn tiếng Việt, hướng dẫn chi tiết từng bước và định lượng nguyên liệu.
        </p>
      </header>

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

        <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer whitespace-nowrap bg-muted/40 px-3 py-1.5 rounded-lg border border-border/50">
          <input type="checkbox" className="form-checkbox text-primary rounded" checked={showFixtures}
            onChange={e => setShowFixtures(e.target.checked)}
          />
          Xem Fixtures
        </label>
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
                  return (
                    <motion.article
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      key={r.id}
                      onClick={() => setSelectedRecipeId(r.id)}
                      className={cn(
                        "p-4 rounded-2xl cursor-pointer shadow-sm transition-all duration-200 border flex flex-col h-full",
                        isSelected 
                          ? "bg-primary/5 border-primary shadow-md ring-1 ring-primary/20" 
                          : "bg-card border-border hover:border-primary/40 hover:shadow-md"
                      )}
                    >
                      <div className="flex justify-between items-start mb-3 gap-2">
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
                            <CheckCircle2 size={10}/> Verified
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground mb-4 mt-auto">
                        <span className="flex items-center gap-1"><Clock size={12}/> {r.cookMinutes}p</span>
                        <span className="flex items-center gap-1"><Users size={12}/> {r.baseServings}</span>
                        <span className="flex items-center gap-1"><Utensils size={12}/> {r.ingredients.length} món</span>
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
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-foreground mb-1">
                      {activeRecipe.titleVi}
                    </h2>
                    <div className="text-xs text-muted-foreground flex items-center gap-2">
                      <Users size={14}/> Khẩu phần: {activeRecipe.baseServings} suất (từ {activeRecipe.minServings}-{activeRecipe.maxServings})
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
                          <li key={ing.ingredientId} className="flex justify-between items-start bg-muted/30 p-2 rounded-lg">
                            <span className="font-medium">
                              {ingObj?.nameVi ?? ing.ingredientId}
                              {ing.role === 'main' && <span className="text-[10px] ml-1 bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-full">Chính</span>}
                              {ing.scaling === 'review' && <span className="text-[10px] ml-1 text-red-500">(kiểm tra)</span>}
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
    </div>
  );
};
