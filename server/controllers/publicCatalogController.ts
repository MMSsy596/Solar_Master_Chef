import { Hono } from 'hono';
import type { CatalogPublicationService } from '../services/catalogPublicationService.ts';

export function createPublicCatalogController(service: CatalogPublicationService): Hono {
  const router = new Hono();

  router.get('/health', async (c) => {
    const catalog = await service.getPublicCatalog();
    return c.json({
      ok: true,
      service: 'solar-master-chef-api',
      catalogRevision: catalog.catalogRevision,
      approvedCount: catalog.manifest.approvedCount,
    });
  });

  router.get('/catalog', async (c) => {
    const catalog = await service.getPublicCatalog();
    c.header('Cache-Control', 'no-store');
    return c.json({
      ok: true,
      data: catalog,
    });
  });

  router.get('/recipes', async (c) => {
    const catalog = await service.getPublicCatalog();
    c.header('Cache-Control', 'no-store');
    return c.json({
      ok: true,
      catalogRevision: catalog.catalogRevision,
      approvedCount: catalog.manifest.approvedCount,
      recipes: catalog.recipes,
    });
  });

  router.get('/recipes/:id', async (c) => {
    const id = c.req.param('id').trim();
    const recipe = await service.getPublicRecipeById(id);
    if (!recipe) {
      return c.json(
        {
          ok: false,
          code: 'RECIPE_NOT_AVAILABLE',
          message: 'Công thức này chưa được xuất bản trong danh mục công khai.',
        },
        404,
      );
    }
    return c.json({ ok: true, recipe });
  });

  router.get('/ingredients', async (c) => {
    const catalog = await service.getPublicCatalog();
    return c.json({
      ok: true,
      catalogRevision: catalog.catalogRevision,
      ingredients: catalog.ingredients,
    });
  });

  router.get('/sources', async (c) => {
    const catalog = await service.getPublicCatalog();
    return c.json({
      ok: true,
      catalogRevision: catalog.catalogRevision,
      sources: catalog.sources,
    });
  });

  return router;
}
