import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import process from 'node:process';
import { NodeSqliteDriver } from '../server/db/nodeSqliteDriver.ts';
import { ensureCatalogDatabaseSeeded } from '../server/db/seed.ts';
import { CatalogRepository } from '../server/repositories/catalogRepository.ts';
import { CatalogPublicationService } from '../server/services/catalogPublicationService.ts';

export async function syncStaticManifestFromSqlite(options?: {
  sqlitePath?: string;
  contentDir?: string;
}): Promise<{ approvedCount: number; manifestPath: string }> {
  const sqlitePath =
    options?.sqlitePath ??
    process.env.SMC_SQLITE_PATH ??
    resolve(process.cwd(), 'data', 'smc-catalog.sqlite');
  const contentDir = options?.contentDir ?? resolve(process.cwd(), 'content');
  const recipesDir = join(contentDir, 'recipes');
  const manifestPath = join(contentDir, 'publication-manifest.json');
  const sourcesPath = join(contentDir, 'sources.json');

  const driver = new NodeSqliteDriver(sqlitePath);
  try {
    const repo = new CatalogRepository(driver);
    await ensureCatalogDatabaseSeeded(repo);
    const service = new CatalogPublicationService(repo);

    const [manifest, catalog, allSourceRows] = await Promise.all([
      service.buildTrustedPublicationManifest(),
      service.getPublicCatalog(),
      repo.listSources(),
    ]);

    await mkdir(recipesDir, { recursive: true });
    for (const recipe of catalog.recipes) {
      await writeFile(
        join(recipesDir, `${recipe.id}.json`),
        `${JSON.stringify(recipe, null, 2)}\n`,
        'utf8',
      );
    }

    await writeFile(
      sourcesPath,
      `${JSON.stringify(allSourceRows.map((r) => r.source), null, 2)}\n`,
      'utf8',
    );
    await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

    return {
      approvedCount: manifest.approvedCount,
      manifestPath,
    };
  } finally {
    await driver.close();
  }
}

if (process.argv[1] && process.argv[1].endsWith('sync-manifest-from-db.ts')) {
  const res = await syncStaticManifestFromSqlite();
  process.stdout.write(
    `[sync-manifest] Synced ${res.approvedCount} approved recipe(s) to ${res.manifestPath}.\n`,
  );
}
