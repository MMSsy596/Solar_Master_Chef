import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { createPublicCatalogController } from './controllers/publicCatalogController.ts';
import { createEditorialAdminController } from './controllers/editorialAdminController.ts';
import { createAdminAuthMiddleware } from './middleware/adminAuth.ts';
import {
  CatalogPublicationService,
  ServiceDomainError,
} from './services/catalogPublicationService.ts';

export interface ApiAppOptions {
  service: CatalogPublicationService;
  getAdminToken: () => string | undefined;
  beforeRequest?: () => Promise<void>;
}

const MAX_BODY_BYTES = 256 * 1024;

export function createApiApp(options: ApiAppOptions): Hono {
  const app = new Hono();

  // Security headers & optional lazy initialization hook (e.g. D1 isolate bootstrap)
  app.use('*', async (c, next) => {
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('X-Frame-Options', 'DENY');
    c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (options.beforeRequest) {
      await options.beforeRequest();
    }
    await next();
  });

  app.use(
    '/api/*',
    bodyLimit({
      maxSize: MAX_BODY_BYTES,
      onError: (c) =>
        c.json(
          {
            ok: false,
            code: 'PAYLOAD_TOO_LARGE',
            message: 'Kích thước dữ liệu gửi lên vượt quá giới hạn an toàn 256 KB.',
          },
          413,
        ),
    }),
  );

  const publicRouter = createPublicCatalogController(options.service);
  const adminRouter = new Hono();
  adminRouter.use('*', createAdminAuthMiddleware(options.getAdminToken));
  adminRouter.route('/', createEditorialAdminController(options.service));

  app.route('/api/v1', publicRouter);
  app.route('/api/v1/admin', adminRouter);

  app.all('/api/*', (c) =>
    c.json(
      {
        ok: false,
        code: 'API_NOT_FOUND',
        message: 'Đường dẫn API không tồn tại.',
      },
      404,
    ),
  );

  app.onError((err, c) => {
    if (err instanceof ServiceDomainError) {
      return c.json(
        {
          ok: false,
          code: err.code,
          message: err.message,
          details: err.details,
        },
        err.statusCode,
      );
    }

    console.error('[API Error]', err instanceof Error ? err.message : String(err));
    return c.json(
      {
        ok: false,
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Đã xảy ra lỗi nội bộ máy chủ.',
      },
      500,
    );
  });

  return app;
}
