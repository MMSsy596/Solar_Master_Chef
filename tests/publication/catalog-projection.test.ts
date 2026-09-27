import { describe, expect, it } from 'vitest';
import { buildPublicCatalog } from '../../scripts/build-public-catalog.ts';
import { sha256RecipeDigest } from '../../src/publication/canonicalRecipe.ts';
import { publicRecipes, publicSources } from '../../src/data/generated/publicCatalog.generated.ts';
import type { Recipe } from '../../src/domain/types.ts';
import { writeFile, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

describe('C09: Public Catalog Projection Integration', () => {
  it('P01: zero manifest projects empty publicRecipes and publicSources (safe-empty)', () => {
    expect(publicRecipes).toEqual([]);
    expect(publicSources).toEqual([]);
  });

  describe('buildPublicCatalog execution and gates', () => {
    const tmpDir = join(process.cwd(), 'tests', 'fixtures', 'tmp-catalog');

    it('successfully projects approved recipe with matching digest into catalog module', async () => {
      await mkdir(join(tmpDir, 'recipes'), { recursive: true });

      const testRecipe: Recipe = {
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
      };

      const digest = sha256RecipeDigest(testRecipe);

      await writeFile(join(tmpDir, 'recipes', `${testRecipe.id}.json`), JSON.stringify(testRecipe, null, 2), 'utf8');

      const manifest = {
        schemaVersion: 1,
        manifestId: 'pub-manifest-test',
        publishedAt: '2026-09-27T00:00:00Z',
        approvedCount: 1,
        entries: [
          {
            manifestVersion: 1,
            recipeId: testRecipe.id,
            recipeContentDigest: digest,
            sourceVariantIds: ['var-01'],
            qa: {
              reviewer: 'qa-tester-01',
              reviewedAt: '2026-09-27T00:00:00Z',
              evidenceRefs: ['github:pr-review:MMSsy596/Solar_Master_Chef#75:123'],
              decision: 'approved',
              safetyCheck: {
                temperatureVerified: true,
                allergenClearanceVerified: true,
                servingProtocolCompliant: true,
                measurementPolicyCompliant: true,
              },
            },
            rights: {
              recipeText: 'approved',
              images: 'none',
              license: 'CC-BY-4.0',
              evidenceRefs: ['github:commit:abc'],
            },
            ownerApproval: {
              approvedBy: 'owner',
              approvedAt: '2026-09-27T00:00:00Z',
              evidenceRef: 'github:issue-comment:123',
            },
            revoked: false,
          },
        ],
      };

      const manifestPath = join(tmpDir, 'publication-manifest.json');
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      const outTs = join(tmpDir, 'publicCatalog.test.ts');
      const res = await buildPublicCatalog({
        manifestPath,
        recipesDir: join(tmpDir, 'recipes'),
        outputPath: outTs,
      });

      expect(res.recipesCount).toBe(1);

      // Clean up tmp files
      await rm(tmpDir, { recursive: true, force: true });
    });

    it('P04 & P05: rejects build when recipe content digest does not match (fails closed)', async () => {
      await mkdir(join(tmpDir, 'recipes'), { recursive: true });

      const testRecipe: Recipe = {
        schemaVersion: 1,
        id: 'fixture-tampered-dish',
        titleVi: 'Món Ăn Bị Thay Đổi',
        status: 'verified',
        sourceIds: ['src-01'],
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
        safetyReview: { reviewedBy: 'safety', reviewedAt: '2026-09-27' },
      };

      await writeFile(join(tmpDir, 'recipes', `${testRecipe.id}.json`), JSON.stringify(testRecipe, null, 2), 'utf8');

      const manifest = {
        schemaVersion: 1,
        manifestId: 'pub-manifest-tampered',
        publishedAt: '2026-09-27T00:00:00Z',
        approvedCount: 1,
        entries: [
          {
            manifestVersion: 1,
            recipeId: testRecipe.id,
            recipeContentDigest: 'sha256-canonical-json-v1:0000000000000000000000000000000000000000000000000000000000000000', // MISMATCH!
            sourceVariantIds: ['var-01'],
            qa: {
              reviewer: 'qa-tester-01',
              reviewedAt: '2026-09-27T00:00:00Z',
              evidenceRefs: ['github:pr-review:MMSsy596/Solar_Master_Chef#75:123'],
              decision: 'approved',
              safetyCheck: {
                temperatureVerified: true,
                allergenClearanceVerified: true,
                servingProtocolCompliant: true,
                measurementPolicyCompliant: true,
              },
            },
            rights: {
              recipeText: 'approved',
              images: 'none',
              license: 'CC-BY-4.0',
              evidenceRefs: ['github:commit:abc'],
            },
            ownerApproval: {
              approvedBy: 'owner',
              approvedAt: '2026-09-27T00:00:00Z',
              evidenceRef: 'github:issue-comment:123',
            },
            revoked: false,
          },
        ],
      };

      const manifestPath = join(tmpDir, 'publication-manifest.json');
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      await expect(
        buildPublicCatalog({
          manifestPath,
          recipesDir: join(tmpDir, 'recipes'),
          outputPath: join(tmpDir, 'publicCatalog.test.ts'),
        }),
      ).rejects.toThrowError(/Sai lệch mã băm \(digest mismatch\)/);

      await rm(tmpDir, { recursive: true, force: true });
    });

    it('P11: excludes revoked entries from projection', async () => {
      await mkdir(join(tmpDir, 'recipes'), { recursive: true });

      const testRecipe: Recipe = {
        schemaVersion: 1,
        id: 'fixture-revoked-dish',
        titleVi: 'Món Bị Thu Hồi',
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
        safetyReview: { reviewedBy: 'safety', reviewedAt: '2026-09-27' },
      };

      const digest = sha256RecipeDigest(testRecipe);
      await writeFile(join(tmpDir, 'recipes', `${testRecipe.id}.json`), JSON.stringify(testRecipe, null, 2), 'utf8');

      const manifest = {
        schemaVersion: 1,
        manifestId: 'pub-manifest-revoked',
        publishedAt: '2026-09-27T00:00:00Z',
        approvedCount: 0,
        entries: [
          {
            manifestVersion: 1,
            recipeId: testRecipe.id,
            recipeContentDigest: digest,
            sourceVariantIds: ['var-01'],
            qa: {
              reviewer: 'qa-tester-01',
              reviewedAt: '2026-09-27T00:00:00Z',
              evidenceRefs: ['github:pr-review:MMSsy596/Solar_Master_Chef#75:123'],
              decision: 'approved',
              safetyCheck: {
                temperatureVerified: true,
                allergenClearanceVerified: true,
                servingProtocolCompliant: true,
                measurementPolicyCompliant: true,
              },
            },
            rights: {
              recipeText: 'approved',
              images: 'none',
              license: 'CC-BY-4.0',
              evidenceRefs: ['github:commit:abc'],
            },
            ownerApproval: {
              approvedBy: 'owner',
              approvedAt: '2026-09-27T00:00:00Z',
              evidenceRef: 'github:issue-comment:123',
            },
            revoked: true, // REVOKED!
            revokedAt: '2026-09-27T12:00:00Z',
            revocationReason: 'Thu hồi do cập nhật nguồn',
          },
        ],
      };

      const manifestPath = join(tmpDir, 'publication-manifest.json');
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      const res = await buildPublicCatalog({
        manifestPath,
        recipesDir: join(tmpDir, 'recipes'),
        outputPath: join(tmpDir, 'publicCatalog.test.ts'),
      });

      expect(res.recipesCount).toBe(0); // Excluded!

      await rm(tmpDir, { recursive: true, force: true });
    });
  });
});
