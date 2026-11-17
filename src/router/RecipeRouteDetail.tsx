import type { Ingredient, Recipe, Source } from '../domain/types';
import { IngredientIcon } from '../features/common/IngredientIcon';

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

  return (
    <article className="max-w-4xl mx-auto p-4 md:p-6">
      <header className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wide text-primary mb-2">
          Công thức {recipe.status}
        </p>
        <h2 className="text-3xl font-bold text-foreground font-serif">{recipe.titleVi}</h2>
        <p className="text-sm text-muted-foreground mt-2">
          {recipe.baseServings} suất · chuẩn cho phép {recipe.minServings}–{recipe.maxServings} suất
        </p>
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

      <section className="bg-card border border-border rounded-2xl p-5 mb-5">
        <h3 className="font-bold text-lg mb-3">Nguyên liệu</h3>
        <ul className="space-y-2">
          {recipe.ingredients.map(item => {
            const ingObj = ingredientMap.get(item.ingredientId);
            return (
              <li key={item.ingredientId} className="flex justify-between items-center gap-4 text-sm">
                <span className="inline-flex items-center gap-2">
                  <IngredientIcon
                    ingredientId={item.ingredientId}
                    category={ingObj?.category}
                    size="small"
                  />
                  <span>{ingObj?.nameVi ?? item.ingredientId}</span>
                </span>
                <span className="font-medium">
                  {item.quantity.value === null ? 'Cần rà soát lượng' : `${item.quantity.value} ${item.quantity.unit}`}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bg-card border border-border rounded-2xl p-5 mb-5">
        <h3 className="font-bold text-lg mb-3">Các bước</h3>
        <ol className="space-y-4">
          {recipe.steps.map((step, index) => (
            <li key={step.id}>
              <p className="font-semibold">{index + 1}. {step.titleVi}</p>
              <p className="text-sm text-muted-foreground mt-1">{step.instructionVi}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-card border border-border rounded-2xl p-5">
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
                    <a href={href} target="_blank" rel="noreferrer noopener" className="underline">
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
