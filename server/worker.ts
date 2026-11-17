import { createApiApp } from './app.ts';
import { CloudflareD1Driver, type CloudflareD1Database } from './db/d1Driver.ts';
import { ensureCatalogDatabaseSeeded } from './db/seed.ts';
import { CatalogRepository } from './repositories/catalogRepository.ts';
import { CatalogPublicationService } from './services/catalogPublicationService.ts';

export interface WorkerAssetFetcher {
  fetch(request: Request): Promise<Response>;
}

export interface CloudflareWorkerEnv {
  DB: CloudflareD1Database;
  ASSETS?: WorkerAssetFetcher;
  SMC_ADMIN_TOKEN?: string;
}

const initializedDbs = new WeakSet<CloudflareD1Database>();

/**
 * Cloudflare Workers + D1 entrypoint:
 * - Serves `/api/v1/*` & `/api/v1/admin/*` through Hono + D1.
 * - Delegates all non-API GET/HEAD requests to Cloudflare Workers Static Assets (`ASSETS` binding with SPA fallback).
 */
export default {
  async fetch(request: Request, env: CloudflareWorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      const driver = new CloudflareD1Driver(env.DB);
      const repo = new CatalogRepository(driver);
      const service = new CatalogPublicationService(repo);

      const app = createApiApp({
        service,
        getAdminToken: () => env.SMC_ADMIN_TOKEN,
        beforeRequest: async () => {
          if (!initializedDbs.has(env.DB)) {
            await ensureCatalogDatabaseSeeded(repo);
            initializedDbs.add(env.DB);
          }
        },
      });

      return app.fetch(request);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Static assets binding (ASSETS) is not configured.', { status: 404 });
  },
};
