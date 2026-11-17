import { serve } from '@hono/node-server';
import { existsSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import process from 'node:process';
import { Hono } from 'hono';
import { createApiApp } from './app.ts';
import { NodeSqliteDriver } from './db/nodeSqliteDriver.ts';
import { ensureCatalogDatabaseSeeded } from './db/seed.ts';
import { CatalogRepository } from './repositories/catalogRepository.ts';
import { CatalogPublicationService } from './services/catalogPublicationService.ts';

const MIME_TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function resolveSafeDistAsset(distDir: string, urlPath: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  if (decoded.includes('\0')) {
    return null;
  }
  const rel = normalize(decoded).replace(/^(\.\.(\/|\\|$))+/, '').replace(/^[/\\]+/, '');
  const candidate = resolve(distDir, rel);
  if (!candidate.startsWith(distDir)) {
    return null;
  }
  return candidate;
}

export interface NodeFullstackServerOptions {
  port?: number;
  hostname?: string;
  sqlitePath?: string;
  distDir?: string;
  adminToken?: string;
}

export async function createNodeFullstackApp(options: NodeFullstackServerOptions = {}) {
  const sqlitePath =
    options.sqlitePath ?? process.env.SMC_SQLITE_PATH ?? resolve(process.cwd(), 'data', 'smc-catalog.sqlite');
  const distDir = options.distDir ?? resolve(process.cwd(), 'dist');

  const driver = new NodeSqliteDriver(sqlitePath);
  const repo = new CatalogRepository(driver);
  await ensureCatalogDatabaseSeeded(repo);

  const service = new CatalogPublicationService(repo);
  const apiApp = createApiApp({
    service,
    getAdminToken: () => options.adminToken ?? process.env.SMC_ADMIN_TOKEN,
  });

  const fullApp = new Hono();
  fullApp.route('/', apiApp);

  // Serve built static SPA from `dist/` when available
  fullApp.get('*', async (c) => {
    if (!existsSync(distDir)) {
      return c.json(
        {
          ok: false,
          code: 'DIST_NOT_BUILT',
          message: 'Thư mục giao diện dist/ chưa được đóng gói. Hãy chạy npm run build trước.',
        },
        404,
      );
    }

    const reqPath = new URL(c.req.url).pathname;
    const assetCandidate = resolveSafeDistAsset(distDir, reqPath === '/' ? '/index.html' : reqPath);

    if (assetCandidate && existsSync(assetCandidate)) {
      const info = await stat(assetCandidate);
      if (info.isFile()) {
        const ext = extname(assetCandidate).toLowerCase();
        const body = await readFile(assetCandidate);
        const cacheControl = assetCandidate.includes(`${join('dist', 'assets')}`)
          ? 'public, max-age=31536000, immutable'
          : 'no-cache';
        return new Response(body, {
          status: 200,
          headers: {
            'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
            'Cache-Control': cacheControl,
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }
    }

    // SPA fallback to dist/index.html for non-asset client routes
    const ext = extname(reqPath).toLowerCase();
    if (!ext || ext === '.html') {
      const indexFile = join(distDir, 'index.html');
      if (existsSync(indexFile)) {
        const html = await readFile(indexFile);
        return new Response(html, {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-cache',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }
    }

    return c.text('Not Found', 404);
  });

  return {
    app: fullApp,
    driver,
    repo,
    service,
  };
}

if (process.argv[1] && process.argv[1].endsWith('nodeServer.ts')) {
  const port = Number(process.env.PORT ?? 8787);
  const hostname = process.env.HOST ?? '127.0.0.1';

  const { app, driver } = await createNodeFullstackApp({ port, hostname });
  const server = serve(
    {
      fetch: app.fetch,
      port,
      hostname,
    },
    (info) => {
      process.stdout.write(
        `[smc-server] Solar Master Chef Full-Stack server listening at http://${hostname}:${info.port}\n`,
      );
    },
  );

  const shutdown = async () => {
    server.close();
    await driver.close();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());
}
