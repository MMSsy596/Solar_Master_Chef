import { describe, it, expect, afterEach } from 'vitest';
import * as fsp from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { applySeoToDocument } from '../../src/seo/seoDom';
import {
  buildApprovedRecipeJsonLd,
  buildRobotsTxt,
  buildSitemapXml,
  resolveRouteSeoMetadata,
} from '../../src/seo/seoProjection';
import { resolveAppRoute } from '../../src/router/routeContract';
import { generateDistSeoArtifacts } from '../../scripts/build-seo-artifacts';
import { assertPublicDist } from '../../scripts/assert-public-dist.mjs';
import { ingredient, recipe } from '../fixtures/contract';
import type { Ingredient, Recipe } from '../../src/domain/types';

describe('CODE-02 — Basic SEO theo Trusted Public Projection', () => {
  const canonicalIngredient: Ingredient = structuredClone(ingredient) as Ingredient;

  const approvedTestRecipe: Recipe = {
    ...(structuredClone(recipe) as Recipe),
    id: 'approved-trung-chien',
    titleVi: 'Trứng chiên hành hoa kiểm duyệt',
    status: 'verified',
    nutrition: { status: 'unknown' },
  };

  const draftTestRecipe: Recipe = {
    ...approvedTestRecipe,
    id: 'draft-unapproved-dish',
    status: 'draft',
  };

  let tempDir: string | null = null;

  afterEach(async () => {
    const script = document.getElementById('smc-recipe-jsonld');
    script?.remove();
    if (tempDir) {
      await fsp.rm(tempDir, { recursive: true, force: true });
      tempDir = null;
    }
  });

  it('zero-approved (approvedCount=0): không sinh recipe URL trong sitemap và không sinh Recipe JSON-LD', () => {
    const sitemap = buildSitemapXml({
      siteOrigin: 'https://chef.example.com',
      approvedCount: 0,
      approvedRecipes: [approvedTestRecipe, draftTestRecipe],
      publishedAt: '2026-09-27T00:00:00Z',
    });

    expect(sitemap).toContain('<loc>https://chef.example.com/</loc>');
    expect(sitemap).toContain('<loc>https://chef.example.com/menu</loc>');
    expect(sitemap).toContain('<loc>https://chef.example.com/goi-y</loc>');
    expect(sitemap).toContain('<loc>https://chef.example.com/mua-sam</loc>');
    expect(sitemap).toContain('<loc>https://chef.example.com/tu-dien</loc>');
    expect(sitemap).not.toContain('approved-trung-chien');
    expect(sitemap).not.toContain('draft-unapproved-dish');
    expect(sitemap).not.toContain('/nghien-cuu');

    // Direct navigation to unapproved recipe route yields noindex + null JSON-LD
    const detailRoute = resolveAppRoute({
      pathname: '/cong-thuc/approved-trung-chien',
      search: '',
      hash: '',
    });
    const seo = resolveRouteSeoMetadata({
      route: detailRoute,
      approvedRecipes: [],
      ingredients: [canonicalIngredient],
      siteOrigin: 'https://chef.example.com',
    });

    expect(seo.robots).toBe('noindex, nofollow');
    expect(seo.jsonLd).toBeNull();
    expect(seo.canonicalUrl).toBe('https://chef.example.com/tu-dien');
  });

  it('approved synthetic fixture trong test: sinh canonical URL khớp router (/tu-dien/:id) và JSON-LD trung thực không bịa kcal/rating/image', () => {
    const sitemap = buildSitemapXml({
      siteOrigin: 'https://chef.example.com',
      approvedCount: 1,
      approvedRecipes: [approvedTestRecipe, draftTestRecipe],
      publishedAt: '2026-09-27T00:00:00Z',
    });

    expect(sitemap).toContain('<loc>https://chef.example.com/tu-dien/approved-trung-chien</loc>');
    expect(sitemap).not.toContain('draft-unapproved-dish');

    // Alias route `/cong-thuc/:id` resolves to canonical `/tu-dien/:id`
    const route = resolveAppRoute({
      pathname: '/cong-thuc/approved-trung-chien',
      search: '',
      hash: '',
    });
    expect(route.canonicalPath).toBe('/tu-dien/approved-trung-chien');

    const seo = resolveRouteSeoMetadata({
      route,
      approvedRecipes: [approvedTestRecipe],
      ingredients: [canonicalIngredient],
      siteOrigin: 'https://chef.example.com',
    });

    expect(seo.robots).toBe('index, follow');
    expect(seo.canonicalUrl).toBe('https://chef.example.com/tu-dien/approved-trung-chien');
    expect(seo.jsonLd).not.toBeNull();
    expect(seo.jsonLd?.['@type']).toBe('Recipe');
    expect(seo.jsonLd?.url).toBe('https://chef.example.com/tu-dien/approved-trung-chien');
    // Must NEVER fabricate nutrition, aggregateRating, or image
    expect(seo.jsonLd?.nutrition).toBeUndefined();
    expect(seo.jsonLd?.aggregateRating).toBeUndefined();
    expect(seo.jsonLd?.image).toBeUndefined();

    // When nutrition.status === 'complete' with verified kcal, include NutritionInformation
    const verifiedNutritionRecipe: Recipe = {
      ...approvedTestRecipe,
      nutrition: { status: 'complete', kcalPerServing: 310, sourceIds: ['src-1'] },
    };
    const withNutrition = buildApprovedRecipeJsonLd(
      verifiedNutritionRecipe,
      [canonicalIngredient],
      'https://chef.example.com',
    );
    expect(withNutrition?.nutrition).toEqual({
      '@type': 'NutritionInformation',
      calories: '310 calories',
    });

    // Draft or fixture recipe never produces JSON-LD
    expect(
      buildApprovedRecipeJsonLd(draftTestRecipe, [canonicalIngredient], 'https://chef.example.com'),
    ).toBeNull();
    expect(
      buildApprovedRecipeJsonLd(
        { ...approvedTestRecipe, id: 'fixture-test-dish' },
        [canonicalIngredient],
        'https://chef.example.com',
      ),
    ).toBeNull();
  });

  it('cập nhật document.head (canonical, og, robots, JSON-LD) và gỡ bỏ query ?share khỏi canonical URL', () => {
    const detailRoute = resolveAppRoute({
      pathname: '/tu-dien/approved-trung-chien',
      search: '',
      hash: '',
    });
    const detailSeo = resolveRouteSeoMetadata({
      route: detailRoute,
      approvedRecipes: [approvedTestRecipe],
      ingredients: [canonicalIngredient],
      siteOrigin: 'https://chef.example.com',
    });
    applySeoToDocument(document, detailSeo);

    expect(document.title).toContain('Trứng chiên hành hoa kiểm duyệt');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://chef.example.com/tu-dien/approved-trung-chien',
    );
    expect(document.getElementById('smc-recipe-jsonld')?.textContent).toContain('"@type":"Recipe"');

    // Navigating to shared shopping link strips ?share=... from canonical and marks noindex
    const shareRoute = resolveAppRoute({
      pathname: '/mua-sam',
      search: '?share=eyJ0b2tlbiI6MTIzfQ',
      hash: '',
    });
    const shareSeo = resolveRouteSeoMetadata({
      route: shareRoute,
      approvedRecipes: [approvedTestRecipe],
      ingredients: [canonicalIngredient],
      siteOrigin: 'https://chef.example.com',
    });
    applySeoToDocument(document, shareSeo);

    expect(shareSeo.canonicalUrl).toBe('https://chef.example.com/mua-sam');
    expect(shareSeo.robots).toBe('noindex, nofollow');
    expect(document.getElementById('smc-recipe-jsonld')).toBeNull();
  });

  it('build-seo-artifacts sinh robots.txt và sitemap.xml vượt qua kiểm toán assertPublicDist (0 leak)', async () => {
    tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'smc-seo-dist-'));
    const result = await generateDistSeoArtifacts({
      distDir: tempDir,
      siteUrl: 'https://chef.example.com',
    });

    expect(result.approvedCount).toBe(0);
    const robots = await fsp.readFile(result.robotsPath, 'utf8');
    const sitemap = await fsp.readFile(result.sitemapPath, 'utf8');

    expect(robots).toBe(buildRobotsTxt('https://chef.example.com'));
    expect(robots).toContain('Disallow: /nghien-cuu');
    expect(robots).toContain('Sitemap: https://chef.example.com/sitemap.xml');
    expect(sitemap).not.toContain('/tu-dien/');

    const audit = await assertPublicDist(tempDir);
    expect(audit.files.length).toBe(2);
    expect(audit.hits).toHaveLength(0);
  });
});
