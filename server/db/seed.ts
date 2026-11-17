import { defaultIngredients } from '../../src/data/defaultCatalog.ts';
import { seedIngredients, seedRecipes } from '../../src/data/seedCatalog.ts';
import canonicalSourcesJson from '../../content/sources.json' with { type: 'json' };
import { sha256RecipeDigest } from '../../src/publication/canonicalRecipe.ts';
import type { Ingredient, Source } from '../../src/domain/types.ts';
import type { CatalogRepository } from '../repositories/catalogRepository.ts';

/**
 * Bootstraps SQL schema and idempotently populates baseline public ingredients (10),
 * canonical sources (30), and sanitized candidate ingredients/recipes (24 draft dishes).
 * Public catalog remains `approvedCount = 0` (`recipes = []`) until explicitly published via Editorial Gate.
 */
export async function ensureCatalogDatabaseSeeded(
  repo: CatalogRepository,
  nowIso: string = new Date().toISOString(),
): Promise<void> {
  await repo.bootstrapSchema();

  const existingCount = await repo.countIngredients();
  if (existingCount > 0) {
    return;
  }

  const publicIds = new Set(defaultIngredients.map((i) => i.id));
  const mergedIngredients: Array<{ exposure: 'public' | 'candidate'; ingredient: Ingredient }> = [
    ...defaultIngredients.map((ingredient) => ({ exposure: 'public' as const, ingredient })),
    ...seedIngredients
      .filter((ing) => !publicIds.has(ing.id))
      .map((ingredient) => ({ exposure: 'candidate' as const, ingredient })),
  ];

  const sources = (canonicalSourcesJson as Source[]).map((source) => ({
    exposure: 'candidate' as const,
    source,
  }));

  const recipes = seedRecipes.map((recipe) => ({
    exposure: 'candidate' as const,
    contentDigest: sha256RecipeDigest(recipe),
    recipe,
  }));

  await repo.seedInitialRecords({
    ingredients: mergedIngredients,
    sources,
    recipes,
    nowIso,
  });
}
