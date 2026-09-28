import { describe, expect, it } from 'vitest';
import { buildPublicCatalog } from '../../scripts/build-public-catalog.ts';
import { sha256RecipeDigest } from '../../src/publication/canonicalRecipe.ts';
import { publicRecipes, publicSources } from '../../src/data/generated/publicCatalog.generated.ts';
import type { Recipe, Source } from '../../src/domain/types.ts';
import { writeFile, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

describe('C09/Publication Gate: Public Catalog Projection Integration', () => {
  it('P01: zero manifest projects empty publicRecipes and publicSources (safe-empty)', () => {
    expect(publicRecipes).toEqual([]);
    expect(publicSources).toEqual([]);
  });

  describe('buildPublicCatalog execution and gates', () => {
    const tmpDir = join(process.cwd(), 'tests', 'fixtures', 'tmp-catalog');

    const makeValidRecipe = (): Recipe => ({
      schemaVersion: 1,
      id: 'fixture-test-dish',
      titleVi: 'Món Thử Nghiệm Kiểm Định',
      status: 'verified',
      sourceIds: ['src-fixture-01'],
      mealTypes: ['lunch'],
      baseServings: 2,
      minServings: 1,
      maxServings: 4,
      prepMinutes: 10,
      cookMinutes: 15,
      requiredEquipment: ['pan'],
      ingredients: [
        {
          ingredientId: 'egg-chicken-raw',
          quantity: { value: 2, unit: 'piece' },
          role: 'main',
          required: true,
          scaling: 'linear',
        },
      ],
      steps: [
        {
          id: 'step-1',
          titleVi: 'Sơ chế',
          instructionVi: 'Sơ chế nguyên liệu sạch sẽ và chuẩn bị đầy đủ trước khi nấu.',
          dependsOn: [],
          activeMinutes: 5,
          equipment: ['pan'],
        },
      ],
      nutrition: { status: 'unknown' },
      reviewedBy: 'reviewer-01',
      reviewedAt: '2026-09-27',
      safetyReview: { reviewedBy: 'safety-officer', reviewedAt: '2026-09-27' },
    });

    const makeValidSource = (): Source => ({
      schemaVersion: 1,
      id: 'src-fixture-01',
      title: 'Nguồn Kiểm Thử Nấu Ăn',
      url: 'https://example.com/fixture-recipe',
      rightsStatus: 'unknown',
      rightsEvidence: null,
      accessedAt: '2026-09-27',
    });

    const makeValidManifest = (recipe: Recipe) => ({
      schemaVersion: 1,
      manifestId: 'pub-manifest-test',
      publishedAt: '2026-09-27T00:00:00Z',
      approvedCount: 1,
      entries: [
        {
          manifestVersion: 1,
          recipeId: recipe.id,
          recipeContentDigest: sha256RecipeDigest(recipe),
          sourceVariantIds: ['var-01'],
          qa: {
            reviewer: 'qa-tester-01',
            reviewedAt: '2026-09-27T00:00:00Z',
            evidenceRefs: ['github:pr-review:MMSsy596/Solar_Master_Chef#75:123'],
            decision: 'approved' as const,
            safetyCheck: {
              temperatureVerified: true,
              allergenClearanceVerified: true,
              servingProtocolCompliant: true,
              measurementPolicyCompliant: true,
            },
          },
          rights: {
            recipeText: 'approved' as const,
            images: 'none' as const,
            license: 'CC-BY-4.0',
            evidenceRefs: ['github:commit:3189f0a4de05bab6f0181ae6f6c373ef15d14cb2'],
          },
          ownerApproval: {
            approvedBy: 'owner',
            approvedAt: '2026-09-27T00:00:00Z',
            evidenceRef: 'github:issue-comment:MMSsy596/Solar_Master_Chef#12:5842710641',
          },
          revoked: false,
        },
      ],
    });

    it('successfully projects approved recipe with matching digest into catalog module', async () => {
      await mkdir(join(tmpDir, 'recipes'), { recursive: true });
      const testRecipe = makeValidRecipe();
      const testSource = makeValidSource();

      await writeFile(join(tmpDir, 'recipes', `${testRecipe.id}.json`), JSON.stringify(testRecipe, null, 2), 'utf8');
      await writeFile(join(tmpDir, 'sources.json'), JSON.stringify([testSource], null, 2), 'utf8');

      const manifest = makeValidManifest(testRecipe);
      const manifestPath = join(tmpDir, 'publication-manifest.json');
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      const outTs = join(tmpDir, 'publicCatalog.test.ts');
      const res = await buildPublicCatalog({
        manifestPath,
        recipesDir: join(tmpDir, 'recipes'),
        sourcesPath: join(tmpDir, 'sources.json'),
        outputPath: outTs,
      });

      expect(res.recipesCount).toBe(1);
      expect(res.sourcesCount).toBe(1);

      await rm(tmpDir, { recursive: true, force: true });
    });

    it('P04 & P05: rejects build when recipe content digest does not match (fails closed)', async () => {
      await mkdir(join(tmpDir, 'recipes'), { recursive: true });
      const testRecipe = makeValidRecipe();
      const testSource = makeValidSource();

      await writeFile(join(tmpDir, 'recipes', `${testRecipe.id}.json`), JSON.stringify(testRecipe, null, 2), 'utf8');
      await writeFile(join(tmpDir, 'sources.json'), JSON.stringify([testSource], null, 2), 'utf8');

      const manifest = makeValidManifest(testRecipe);
      manifest.entries[0].recipeContentDigest = 'sha256-canonical-json-v1:0000000000000000000000000000000000000000000000000000000000000000'; // MISMATCH!

      const manifestPath = join(tmpDir, 'publication-manifest.json');
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      await expect(
        buildPublicCatalog({
          manifestPath,
          recipesDir: join(tmpDir, 'recipes'),
          sourcesPath: join(tmpDir, 'sources.json'),
          outputPath: join(tmpDir, 'publicCatalog.test.ts'),
        }),
      ).rejects.toThrowError(/Sai lệch mã băm \(digest mismatch\)/);

      await rm(tmpDir, { recursive: true, force: true });
    });

    it('P11: excludes revoked entries from projection', async () => {
      await mkdir(join(tmpDir, 'recipes'), { recursive: true });
      const testRecipe = makeValidRecipe();
      const testSource = makeValidSource();

      await writeFile(join(tmpDir, 'recipes', `${testRecipe.id}.json`), JSON.stringify(testRecipe, null, 2), 'utf8');
      await writeFile(join(tmpDir, 'sources.json'), JSON.stringify([testSource], null, 2), 'utf8');

      const manifest = makeValidManifest(testRecipe);
      manifest.approvedCount = 0;
      manifest.entries[0].revoked = true;
      (manifest.entries[0] as unknown as Record<string, unknown>).revokedAt = '2026-09-27T12:00:00Z';
      (manifest.entries[0] as unknown as Record<string, unknown>).revocationReason = 'Thu hồi kiểm định';

      const manifestPath = join(tmpDir, 'publication-manifest.json');
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      const res = await buildPublicCatalog({
        manifestPath,
        recipesDir: join(tmpDir, 'recipes'),
        sourcesPath: join(tmpDir, 'sources.json'),
        outputPath: join(tmpDir, 'publicCatalog.test.ts'),
      });

      expect(res.recipesCount).toBe(0);

      await rm(tmpDir, { recursive: true, force: true });
    });

    it('PUB-R01: rejects projection when QA safety check has false values', async () => {
      await mkdir(join(tmpDir, 'recipes'), { recursive: true });
      const testRecipe = makeValidRecipe();
      const testSource = makeValidSource();

      await writeFile(join(tmpDir, 'recipes', `${testRecipe.id}.json`), JSON.stringify(testRecipe, null, 2), 'utf8');
      await writeFile(join(tmpDir, 'sources.json'), JSON.stringify([testSource], null, 2), 'utf8');

      const manifest = makeValidManifest(testRecipe);
      manifest.entries[0].qa.safetyCheck.temperatureVerified = false; // FALSE!

      const manifestPath = join(tmpDir, 'publication-manifest.json');
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      await expect(
        buildPublicCatalog({
          manifestPath,
          recipesDir: join(tmpDir, 'recipes'),
          sourcesPath: join(tmpDir, 'sources.json'),
          outputPath: join(tmpDir, 'publicCatalog.test.ts'),
        }),
      ).rejects.toThrow();

      await rm(tmpDir, { recursive: true, force: true });
    });

    it('PUB-R02: rejects projection when sourceVariantIds is empty', async () => {
      await mkdir(join(tmpDir, 'recipes'), { recursive: true });
      const testRecipe = makeValidRecipe();
      const testSource = makeValidSource();

      await writeFile(join(tmpDir, 'recipes', `${testRecipe.id}.json`), JSON.stringify(testRecipe, null, 2), 'utf8');
      await writeFile(join(tmpDir, 'sources.json'), JSON.stringify([testSource], null, 2), 'utf8');

      const manifest = makeValidManifest(testRecipe);
      manifest.entries[0].sourceVariantIds = []; // EMPTY!

      const manifestPath = join(tmpDir, 'publication-manifest.json');
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      await expect(
        buildPublicCatalog({
          manifestPath,
          recipesDir: join(tmpDir, 'recipes'),
          sourcesPath: join(tmpDir, 'sources.json'),
          outputPath: join(tmpDir, 'publicCatalog.test.ts'),
        }),
      ).rejects.toThrow();

      await rm(tmpDir, { recursive: true, force: true });
    });

    it('PUB-R03: rejects projection when sourceVariantIds contains duplicates', async () => {
      await mkdir(join(tmpDir, 'recipes'), { recursive: true });
      const testRecipe = makeValidRecipe();
      const testSource = makeValidSource();

      await writeFile(join(tmpDir, 'recipes', `${testRecipe.id}.json`), JSON.stringify(testRecipe, null, 2), 'utf8');
      await writeFile(join(tmpDir, 'sources.json'), JSON.stringify([testSource], null, 2), 'utf8');

      const manifest = makeValidManifest(testRecipe);
      manifest.entries[0].sourceVariantIds = ['var-01', 'var-01']; // DUPLICATE!

      const manifestPath = join(tmpDir, 'publication-manifest.json');
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      await expect(
        buildPublicCatalog({
          manifestPath,
          recipesDir: join(tmpDir, 'recipes'),
          sourcesPath: join(tmpDir, 'sources.json'),
          outputPath: join(tmpDir, 'publicCatalog.test.ts'),
        }),
      ).rejects.toThrow();

      await rm(tmpDir, { recursive: true, force: true });
    });

    it('PUB-R04: fails closed when referenced source in sourceIds does not exist', async () => {
      await mkdir(join(tmpDir, 'recipes'), { recursive: true });
      const testRecipe = makeValidRecipe();
      testRecipe.sourceIds = ['src-missing-999']; // MISSING!
      const digest = sha256RecipeDigest(testRecipe);

      await writeFile(join(tmpDir, 'recipes', `${testRecipe.id}.json`), JSON.stringify(testRecipe, null, 2), 'utf8');
      await writeFile(join(tmpDir, 'sources.json'), JSON.stringify([], null, 2), 'utf8');

      const manifest = makeValidManifest(testRecipe);
      manifest.entries[0].recipeContentDigest = digest;

      const manifestPath = join(tmpDir, 'publication-manifest.json');
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      await expect(
        buildPublicCatalog({
          manifestPath,
          recipesDir: join(tmpDir, 'recipes'),
          sourcesPath: join(tmpDir, 'sources.json'),
          outputPath: join(tmpDir, 'publicCatalog.test.ts'),
        }),
      ).rejects.toThrowError(/Nguồn tham chiếu 'src-missing-999' trong công thức đã duyệt không tìm thấy/);

      await rm(tmpDir, { recursive: true, force: true });
    });

    it('PUB-R05: fails closed when referenced source in sourceIds is malformed', async () => {
      await mkdir(join(tmpDir, 'recipes'), { recursive: true });
      const testRecipe = makeValidRecipe();

      await writeFile(join(tmpDir, 'recipes', `${testRecipe.id}.json`), JSON.stringify(testRecipe, null, 2), 'utf8');
      // Malformed source missing required fields
      const malformedSource = { id: 'src-fixture-01', title: 'Thiếu url' };
      await writeFile(join(tmpDir, 'sources.json'), JSON.stringify([malformedSource], null, 2), 'utf8');

      const manifest = makeValidManifest(testRecipe);
      const manifestPath = join(tmpDir, 'publication-manifest.json');
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      await expect(
        buildPublicCatalog({
          manifestPath,
          recipesDir: join(tmpDir, 'recipes'),
          sourcesPath: join(tmpDir, 'sources.json'),
          outputPath: join(tmpDir, 'publicCatalog.test.ts'),
        }),
      ).rejects.toThrowError(/Nguồn tham chiếu 'src-fixture-01' không hợp lệ theo Source schema v1/);

      await rm(tmpDir, { recursive: true, force: true });
    });
  });
});
