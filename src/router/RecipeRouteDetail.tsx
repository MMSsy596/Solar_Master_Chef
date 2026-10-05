import type { Ingredient, Recipe, Source } from '../domain/types';
import { DishIllustration } from '../data/dishIllustrations';
import { IngredientIcon } from '../features/common/IngredientIcon';
import { getDishMetadata, getIngredientMetadata } from '../data/dishMetadata';
import { Sparkles, HeartPulse, Clock, Users } from 'lucide-react';

export interface RecipeRouteDetailProps {
  recipe: Recipe;
  ingredients: readonly Ingredient[];
  sources: readonly Source[];
  onAddToMenu?: (recipeId: string) => void;
}

export function RecipeRouteDetail({
  recipe,
  ingredients,
  sources,
  onAddToMenu,
}: RecipeRouteDetailProps) {
  const ingredientMap = new Map(ingredients.map(item => [item.id, item]));
  const sourceMap = new Map(sources.map(item => [item.id, item]));
  const dishMeta = getDishMetadata(recipe.id);

  return (
    <article className="max-w-4xl mx-auto p-4 md:p-6 animate-in fade-in duration-300">
      {/* Hero Illustration */}
      <div className="w-full h-48 md:h-64 rounded-2xl overflow-hidden mb-6 bg-muted/30 border border-border shadow-sm">
        <DishIllustration recipeId={recipe.id} className="w-full h-full object-cover" />
      </div>

      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="text-xs font-bold uppercase tracking-wide text-primary">
            Công thức {recipe.status}
          </span>
          {dishMeta.healthTags.map((tag, i) => (
            <span
              key={i}
              className="text-[10px] bg-primary/10 text-primary font-medium px-2 py-0.5 rounded-full flex items-center gap-1"
            >
              <Sparkles size={8} /> {tag}
            </span>
          ))}
        </div>

        <h2 className="text-3xl font-bold text-foreground font-serif">{recipe.titleVi}</h2>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-2">
          <span className="flex items-center gap-1">
            <Users size={16} /> {recipe.baseServings} suất · chuẩn cho phép {recipe.minServings}–{recipe.maxServings} suất
          </span>
          <span className="flex items-center gap-1">
            <Clock size={16} /> {recipe.cookMinutes} phút
          </span>
        </div>

        {dishMeta.flavorProfileVi && (
          <p className="mt-3 text-sm text-primary font-medium flex items-center gap-1.5 bg-primary/5 p-3 rounded-xl border border-primary/15">
            <HeartPulse size={16} className="shrink-0" /> {dishMeta.flavorProfileVi}
          </p>
        )}

        {dishMeta.benefitsVi && (
          <div className="mt-3 text-xs text-muted-foreground bg-muted/40 p-3 rounded-xl border border-border">
            <strong className="text-foreground block mb-1">Công dụng dinh dưỡng & sức khỏe:</strong>
            <p className="leading-relaxed">{dishMeta.benefitsVi}</p>
          </div>
        )}

        {onAddToMenu && (
          <button
            type="button"
            className="btn btn-primary mt-4"
            onClick={() => onAddToMenu(recipe.id)}
          >
            Thêm vào thực đơn
          </button>
        )}
      </header>

      <section className="bg-card border border-border rounded-2xl p-5 mb-5 shadow-sm">
        <h3 className="font-bold text-lg mb-3">Nguyên liệu</h3>
        <ul className="space-y-2.5">
          {recipe.ingredients.map(item => {
            const ingObj = ingredientMap.get(item.ingredientId);
            const ingMeta = getIngredientMetadata(item.ingredientId);

            return (
              <li
                key={item.ingredientId}
                className="flex justify-between items-center gap-4 text-sm p-2 rounded-lg bg-muted/30 border border-border/40"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <IngredientIcon
                    ingredientId={item.ingredientId}
                    category={ingObj?.category}
                    size={22}
                    className="shrink-0 text-primary"
                  />
                  <div>
                    <span className="font-medium text-foreground">
                      {ingObj?.nameVi ?? item.ingredientId}
                    </span>
                    {ingMeta.benefitsVi && (
                      <p className="text-[11px] text-muted-foreground truncate">
                        {ingMeta.benefitsVi}
                      </p>
                    )}
                  </div>
                </div>
                <span className="font-semibold text-muted-foreground shrink-0 text-xs">
                  {item.quantity.value === null ? 'Cần rà soát lượng' : `${item.quantity.value} ${item.quantity.unit}`}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bg-card border border-border rounded-2xl p-5 mb-5 shadow-sm">
        <h3 className="font-bold text-lg mb-3">Các bước</h3>
        <ol className="space-y-4">
          {recipe.steps.map((step, index) => (
            <li key={step.id} className="relative pl-6">
              <div className="absolute left-0 top-0.5 w-4 h-4 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[10px] font-bold">
                {index + 1}
              </div>
              <p className="font-semibold text-foreground">{index + 1}. {step.titleVi}</p>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{step.instructionVi}</p>
              {(step.activeMinutes > 0 || (step.passiveMinutes && step.passiveMinutes > 0)) && (
                <div className="mt-1.5 flex gap-2 text-xs text-muted-foreground">
                  <span className="bg-muted px-2 py-0.5 rounded">⏱️ Nấu {step.activeMinutes}p</span>
                  {step.passiveMinutes ? (
                    <span className="bg-muted px-2 py-0.5 rounded">⏳ Chờ {step.passiveMinutes}p</span>
                  ) : null}
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-card border border-border rounded-2xl p-5 shadow-sm">
        <h3 className="font-bold text-lg mb-3">Nguồn</h3>
        {recipe.sourceIds.length === 0 ? (
          <p className="text-sm text-muted-foreground">Chưa có nguồn công bố được phép hiển thị.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {recipe.sourceIds.map(sourceId => {
              const source = sourceMap.get(sourceId);
              if (!source) return <li key={sourceId}>{sourceId} — nguồn chưa có trong public catalog.</li>;
              const href = /^https?:\/\//i.test(source.url) ? source.url : null;
              return (
                <li key={sourceId}>
                  {href ? (
                    <a href={href} target="_blank" rel="noreferrer noopener" className="underline text-primary hover:text-primary/80">
                      {source.title}
                    </a>
                  ) : source.title}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </article>
  );
}
