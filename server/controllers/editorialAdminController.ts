import { Hono } from 'hono';
import {
  parseAttachSourceDto,
  parsePublishRecipeDto,
  parseRevokeRecipeDto,
} from '../dto/catalogDto.ts';
import type { CatalogPublicationService } from '../services/catalogPublicationService.ts';

export function createEditorialAdminController(service: CatalogPublicationService): Hono {
  const router = new Hono();

  router.get('/overview', async (c) => {
    const overview = await service.getEditorialOverview();
    c.header('Cache-Control', 'no-store');
    return c.json({
      ok: true,
      data: overview,
    });
  });

  router.get('/manifest', async (c) => {
    const manifest = await service.buildTrustedPublicationManifest();
    c.header('Cache-Control', 'no-store');
    return c.json({
      ok: true,
      manifest,
    });
  });

  router.post('/recipes/:id/sources', async (c) => {
    const recipeId = c.req.param('id').trim();
    let rawBody: unknown;
    try {
      rawBody = await c.req.json();
    } catch {
      return c.json(
        { ok: false, code: 'INVALID_JSON', message: 'Nội dung JSON không hợp lệ.' },
        400,
      );
    }

    const parsed = parseAttachSourceDto(rawBody);
    if (!parsed.ok) {
      return c.json(
        {
          ok: false,
          code: 'VALIDATION_ERROR',
          message: 'Thông tin nguồn tham chiếu không hợp lệ.',
          errors: parsed.errors,
        },
        400,
      );
    }

    const result = await service.attachSourceToCandidate(recipeId, parsed.value);
    return c.json({
      ok: true,
      data: result,
    });
  });

  router.post('/publications/publish', async (c) => {
    let rawBody: unknown;
    try {
      rawBody = await c.req.json();
    } catch {
      return c.json(
        { ok: false, code: 'INVALID_JSON', message: 'Nội dung JSON không hợp lệ.' },
        400,
      );
    }

    const parsed = parsePublishRecipeDto(rawBody);
    if (!parsed.ok) {
      return c.json(
        {
          ok: false,
          code: 'VALIDATION_ERROR',
          message: 'Hồ sơ phê duyệt xuất bản chưa đáp ứng đầy đủ điều kiện bắt buộc.',
          errors: parsed.errors,
        },
        400,
      );
    }

    const published = await service.publishCandidateRecipe(parsed.value);
    return c.json({
      ok: true,
      data: published,
    });
  });

  router.post('/publications/revoke', async (c) => {
    let rawBody: unknown;
    try {
      rawBody = await c.req.json();
    } catch {
      return c.json(
        { ok: false, code: 'INVALID_JSON', message: 'Nội dung JSON không hợp lệ.' },
        400,
      );
    }

    const parsed = parseRevokeRecipeDto(rawBody);
    if (!parsed.ok) {
      return c.json(
        {
          ok: false,
          code: 'VALIDATION_ERROR',
          message: 'Yêu cầu thu hồi xuất bản không hợp lệ.',
          errors: parsed.errors,
        },
        400,
      );
    }

    const revoked = await service.revokePublishedRecipe(parsed.value);
    return c.json({
      ok: true,
      data: revoked,
    });
  });

  return router;
}
