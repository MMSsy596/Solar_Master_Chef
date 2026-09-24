import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, Search, Filter, Clock, PlusCircle, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { cn } from '../../lib/utils';
import React, { useState } from 'react';
import type { ContractBundle, InventoryLot, Recipe, Ingredient } from '../../domain/types';
import { recommendRecipes, type Recommendation, type MealType, type CalorieLevel } from '../../domain/recommend';
import { currentExposure, type RecipeExposure } from '../../domain/recipeEligibility';

export interface RecommendPageProps {
  catalog: Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'>;
  inventorySnapshot: InventoryLot[];
  asOfDate: string;
  onSelectRecipeForMenu?: (recipeId: string) => void;
  exposure?: RecipeExposure;
}

export const RecommendPage: React.FC<RecommendPageProps> = ({
  catalog,
  inventorySnapshot,
  asOfDate,
  onSelectRecipeForMenu,
  exposure = currentExposure,
}) => {
  const effectiveExposure = exposure;
  const [mealType, setMealType] = useState<MealType | 'all'>('all');
  const [calorieLevel, setCalorieLevel] = useState<CalorieLevel | 'all'>('all');
  const [servings, setServings] = useState<number>(4);
  const [onlyOnHand, setOnlyOnHand] = useState<boolean>(false);
  const [includeDrinks, setIncludeDrinks] = useState<boolean>(true);
  const [useSynthetic, setUseSynthetic] = useState<boolean>(effectiveExposure === 'qa');
  const [suggestions, setSuggestions] = useState<Recommendation[]>([]);
  const [blocked, setBlocked] = useState<Array<{ recipeId: string; reasons: string[] }>>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const recipeMap = React.useMemo(
    () => new Map(catalog.recipes.map(r => [r.id, r])),
    [catalog.recipes]
  );
  const ingredientMap = React.useMemo(
    () => new Map(catalog.ingredients.map(i => [i.id, i])),
    [catalog.ingredients]
  );

  const handleRecommend = () => {
    setHasSearched(true);
    // Trong môi trường public/production, luôn khóa đóng fail-closed, không bao giờ dùng synthetic fixture
    const resolvedExposure = effectiveExposure === 'qa' && useSynthetic
      ? ({ kind: 'synthetic' } as const)
      : ({ kind: 'public' } as const);

    const res = recommendRecipes({
      catalog,
      inventorySnapshot,
      asOfDate: asOfDate || '2026-09-21',
      servings,
      mealType: mealType === 'all' ? undefined : mealType,
      calorieLevel: calorieLevel === 'all' ? undefined : calorieLevel,
      onlyOnHand,
      includeDrinkSuggestions: includeDrinks,
      exposure: resolvedExposure,
    });

    if (res.ok) {
      setSuggestions(res.value.suggestions);
      setBlocked(res.value.blocked);
    } else {
      setSuggestions([]);
      setBlocked([]);
    }
  };

  return (
    <div className="flex flex-col w-full p-4 md:p-6 mx-auto max-w-7xl animate-in fade-in duration-500">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-foreground font-serif tracking-tight flex items-center gap-2">
          💡 Gợi ý món ăn thông minh
        </h1>
        <p className="mt-1 text-muted-foreground text-sm">
          Đề xuất món dựa trên nguyên liệu sẵn có trong kho, khẩu phần và nhu cầu calo.
        </p>
      </header>

      {/* Filter Controls Card */}
      <section className="bg-card rounded-2xl p-5 shadow-sm border border-border mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="recommend-meal-type" className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Filter size={14} className="text-primary"/> Bữa ăn:
            </label>
            <select
              id="recommend-meal-type"
              value={mealType}
              onChange={e => setMealType(e.target.value as MealType | 'all')}
              className="form-control text-sm"
            >
              <option value="all">Tất cả bữa ăn</option>
              <option value="breakfast">Bữa sáng</option>
              <option value="lunch">Bữa trưa</option>
              <option value="dinner">Bữa tối</option>
              <option value="snack">Ăn nhẹ</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="recommend-calorie-level" className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Lightbulb size={14} className="text-primary"/> Nhu cầu Calo:
            </label>
            <select
              id="recommend-calorie-level"
              value={calorieLevel}
              onChange={e => setCalorieLevel(e.target.value as CalorieLevel | 'all')}
              className="form-control text-sm"
            >
              <option value="all">Mọi mức calo</option>
              <option value="low">Ít calo / Eat clean (≤ 400 kcal)</option>
              <option value="medium">Vừa phải (400 - 700 kcal)</option>
              <option value="high">Nhiều calo / Năng lượng (&gt; 700 kcal)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Clock size={14} className="text-primary"/> Số suất ăn:
            </label>
            <input
              type="number"
              min="1"
              max="20"
              value={servings}
              onChange={e => setServings(parseInt(e.target.value, 10) || 1)}
              className="form-control text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 mb-5 bg-muted/30 p-3 rounded-xl border border-border/50">
          <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer font-medium">
            <input type="checkbox" className="form-checkbox text-primary rounded" checked={onlyOnHand}
              onChange={e => setOnlyOnHand(e.target.checked)}
            />
            Chỉ gợi ý món kho đã đủ (100% on-hand)
          </label>

          <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer font-medium">
            <input type="checkbox" className="form-checkbox text-primary rounded" checked={includeDrinks}
              onChange={e => setIncludeDrinks(e.target.checked)}
            />
            Kèm gợi ý đồ uống
          </label>

          {effectiveExposure === 'qa' && (
            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer font-medium bg-white px-2 py-1 rounded shadow-sm border border-border">
              <input type="checkbox" className="form-checkbox text-primary rounded" checked={useSynthetic}
                onChange={e => setUseSynthetic(e.target.checked)}
              />
              Synthetic Fixtures (QA)
            </label>
          )}
        </div>

        <button
          type="button"
          onClick={handleRecommend}
          className="btn btn-primary w-full sm:w-auto shadow-sm flex items-center justify-center gap-2 py-2.5 px-6"
        >
          <Search size={18} /> Tìm Gợi ý Món Ăn
        </button>
      </section>

      {/* Results Section */}
      <AnimatePresence>
        {hasSearched && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-foreground">
                Kết quả gợi ý ({suggestions.length})
              </h2>
            </div>

            {suggestions.length === 0 ? (
              <div className="p-8 bg-card rounded-2xl border border-border shadow-sm text-center flex flex-col items-center gap-3">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-2">
                  <Search size={32} className="text-muted-foreground" />
                </div>
                <p className="text-base font-bold text-foreground">
                  {!useSynthetic
                    ? 'Hiện chưa có công thức kiểm duyệt công khai.'
                    : 'Không tìm thấy món ăn phù hợp với tiêu chí.'}
                </p>
                {blocked.length > 0 && (
                  <div className="mt-4 text-left w-full max-w-lg bg-red-50/50 p-4 rounded-xl border border-red-100">
                    <strong className="text-sm text-red-800 flex items-center gap-2 mb-2">
                      <AlertTriangle size={16}/> Các món bị loại trừ do an toàn/suất ăn:
                    </strong>
                    <ul className="text-xs text-red-700 space-y-1 list-disc pl-5">
                      {blocked.map(b => (
                        <li key={b.recipeId} className="leading-relaxed">
                          <span className="font-semibold">{recipeMap.get(b.recipeId)?.titleVi ?? b.recipeId}</span>: {b.reasons.join('; ')}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <AnimatePresence>
                  {suggestions.map((s, idx) => {
                    const r: Recipe | undefined = recipeMap.get(s.recipeId);
                    
                    const isSufficient = s.availability === 'sufficient';
                    const isShortage = s.availability === 'shortage';
                    
                    const badgeClass = isSufficient 
                      ? "bg-emerald-100 text-emerald-800 ring-emerald-200" 
                      : isShortage ? "bg-amber-100 text-amber-800 ring-amber-200" : "bg-muted text-muted-foreground ring-border";
                    const badgeLabel = isSufficient ? 'Đủ nguyên liệu' : isShortage ? 'Thiếu một phần' : 'Cần kiểm kho';

                    return (
                      <motion.article
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.05 }}
                        key={s.recipeId}
                        className="bg-card rounded-2xl border border-border shadow-sm flex flex-col overflow-hidden hover:shadow-md hover:border-primary/30 transition-all"
                      >
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex justify-between items-start mb-3 gap-3">
                            <h3 className="font-bold text-lg text-primary leading-tight">
                              {r?.titleVi ?? s.recipeId}
                            </h3>
                            <span className={cn("text-[10px] px-2 py-1 rounded-md font-bold shrink-0 ring-1", badgeClass)}>
                              {badgeLabel}
                            </span>
                          </div>

                          <div className="text-xs text-muted-foreground mb-4 flex gap-3 flex-wrap">
                            <span className="bg-muted px-2 py-1 rounded-md font-medium">
                              {s.kind === 'optional_drink' ? '🍹 Đồ uống' : '🍽️ Món ăn'}
                            </span>
                            {r && (
                              <span className="bg-muted px-2 py-1 rounded-md font-medium">
                                ⏱️ Nấu: {r.cookMinutes}p
                              </span>
                            )}
                          </div>

                          {/* Ingredient coverage details */}
                          <div className="mt-auto bg-muted/30 rounded-xl p-3 border border-border/50">
                            <div className="text-xs font-bold text-foreground mb-2 flex items-center gap-1.5">
                              <Info size={14} className="text-primary"/> Chi tiết nguyên liệu:
                            </div>
                            <ul className="space-y-1.5">
                              {s.lines.map(line => {
                                const ing: Ingredient | undefined = ingredientMap.get(line.ingredientId);
                                return (
                                  <li key={line.ingredientId} className="text-xs flex justify-between items-center py-0.5 border-b border-border/30 last:border-0">
                                    <span className="text-muted-foreground font-medium truncate pr-2">
                                      {ing?.nameVi ?? line.ingredientId} <span className="text-[10px] opacity-70">({line.required.value}{line.required.unit})</span>
                                    </span>
                                    {line.missingEligibleLot ? (
                                      <span className="text-amber-600 font-semibold shrink-0 bg-amber-50 px-1.5 rounded">Chưa có</span>
                                    ) : line.knownStockGap && line.knownStockGap.value > 0 ? (
                                      <span className="text-red-500 font-semibold shrink-0 bg-red-50 px-1.5 rounded">Thiếu {line.knownStockGap.value}</span>
                                    ) : (
                                      <span className="text-emerald-600 font-semibold shrink-0 flex items-center gap-0.5"><CheckCircle2 size={12}/> Đủ</span>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </div>

                        {onSelectRecipeForMenu && (
                          <div className="p-3 border-t border-border bg-muted/10">
                            <button
                              type="button"
                              onClick={() => onSelectRecipeForMenu(s.recipeId)}
                              className="btn btn-primary w-full py-2 flex justify-center items-center gap-2 shadow-sm"
                            >
                              <PlusCircle size={16} /> Thêm vào thực đơn
                            </button>
                          </div>
                        )}
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};
