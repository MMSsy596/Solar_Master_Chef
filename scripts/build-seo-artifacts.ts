import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import process from 'node:process';
import {
  publicationManifestMeta,
  publicRecipes,
} from '../src/data/generated/publicCatalog.generated.ts';
import { buildRobotsTxt, buildSitemapXml, normalizeSiteOrigin } from '../src/seo/seoProjection.ts';

const DEFAULT_DIST_DIR = resolve(process.cwd(), 'dist');

export async function generateDistSeoArtifacts(options?: {
  distDir?: string;
  siteUrl?: string;
}): Promise<{ robotsPath: string; sitemapPath: string; approvedCount: number }> {
  const distDir = options?.distDir ? resolve(options.distDir) : DEFAULT_DIST_DIR;
  const configuredOrigin =
    options?.siteUrl ??
    process.env.PUBLIC_SITE_URL ??
    process.env.VITE_PUBLIC_SITE_URL ??
    '';

  const siteOrigin = normalizeSiteOrigin(configuredOrigin || 'https://solar-master-chef.pages.dev');
  await mkdir(distDir, { recursive: true });

  const robotsTxt = buildRobotsTxt(configuredOrigin ? siteOrigin : '');
  const sitemapXml = buildSitemapXml({
    siteOrigin,
    approvedCount: publicationManifestMeta.approvedCount,
    approvedRecipes: publicRecipes,
    publishedAt: publicationManifestMeta.publishedAt,
  });

  const robotsPath = join(distDir, 'robots.txt');
  const sitemapPath = join(distDir, 'sitemap.xml');

  await writeFile(robotsPath, robotsTxt, 'utf8');
  await writeFile(sitemapPath, sitemapXml, 'utf8');

  return {
    robotsPath,
    sitemapPath,
    approvedCount: publicationManifestMeta.approvedCount,
  };
}

if (process.argv[1] && process.argv[1].endsWith('build-seo-artifacts.ts')) {
  try {
    const res = await generateDistSeoArtifacts();
    process.stdout.write(
      `[build-seo] Generated robots.txt and sitemap.xml (approvedCount=${res.approvedCount}).\n`,
    );
  } catch (err) {
    process.stderr.write(
      `[build-seo] Error generating SEO artifacts: ${err instanceof Error ? err.message : String(err)}\n`,
    );
    process.exit(1);
  }
}
