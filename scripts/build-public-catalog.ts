import { readdir, readFile, stat, writeFile, mkdir } from 'node:fs/promises';
import { resolve, join, dirname } from 'node:path';
import process from 'node:process';
import { validatePublicationManifest } from '../src/research/validators.ts';
import { validateRecipe, validateSource } from '../src/domain/contract.ts';
import { sha256RecipeDigest } from '../src/publication/canonicalRecipe.ts';
import type { Recipe, Source } from '../src/domain/types.ts';
import type { TrustedPublicationManifest } from '../src/research/types.ts';

const MAX_JSON_BYTES = 2_000_000;

async function readJson<T>(file: string): Promise<T> {
  const metadata = await stat(file);
  if (metadata.size > MAX_JSON_BYTES) {
    throw new Error(`${file}: JSON vượt quá giới hạn 2 MB`);
  }
  return JSON.parse(await readFile(file, 'utf8')) as T;
}

export interface BuildPublicCatalogOptions {
  manifestPath?: string;
  recipesDir?: string;
  sourcesPath?: string;
  outputPath?: string;
}

export async function buildPublicCatalog(options?: BuildPublicCatalogOptions): Promise<{
  recipesCount: number;
  sourcesCount: number;
  outputPath: string;
}> {
  const manifestPath = options?.manifestPath ? resolve(options.manifestPath) : resolve('content', 'publication-manifest.json');
  const recipesDir = options?.recipesDir ? resolve(options.recipesDir) : resolve('content', 'recipes');
  const sourcesPath = options?.sourcesPath ? resolve(options.sourcesPath) : resolve('content', 'sources.json');
  const outputPath = options?.outputPath ? resolve(options.outputPath) : resolve('src', 'data', 'generated', 'publicCatalog.generated.ts');

  // 1. Read & Validate Publication Manifest
  let rawManifest: unknown;
  try {
    rawManifest = await readJson(manifestPath);
  } catch (err: unknown) {
    throw new Error(`Không thể đọc publication manifest tại '${manifestPath}': ${err instanceof Error ? err.message : String(err)}`);
  }

  const manifestValidation = validatePublicationManifest(rawManifest);
  if (!manifestValidation.ok) {
    throw new Error(`Publication manifest không hợp lệ:\n${manifestValidation.errors.join('\n')}`);
  }

  const manifest: TrustedPublicationManifest = manifestValidation.value;

  // 2. Read Sources (support file or directory)
  let allSources: Source[] = [];
  try {
    const sStat = await stat(sourcesPath);
    if (sStat.isDirectory()) {
      const files = await readdir(sourcesPath);
      for (const f of files) {
        if (f.endsWith('.json')) {
          const s = await readJson<Source>(join(sourcesPath, f));
          allSources.push(s);
        }
      }
    } else {
      allSources = await readJson<Source[]>(sourcesPath);
    }
  } catch {
    allSources = [];
  }
  const sourcesById = new Map<string, Source>(allSources.map((s) => [s.id, s]));

  // 3. Project Approved Recipes
  const projectedRecipes: Recipe[] = [];
  const requiredSourceIds = new Set<string>();

  for (let i = 0; i < manifest.entries.length; i++) {
    const entry = manifest.entries[i];

    // Exclude revoked entries
    if (entry.revoked) {
      continue;
    }

    // Require approved QA decision
    if (entry.qa.decision !== 'approved') {
      throw new Error(`Công thức '${entry.recipeId}' có quyết định QA không phải 'approved'!`);
    }

    // Strict safety check verification (PUB-R01)
    const safety = entry.qa.safetyCheck;
    if (
      !safety ||
      safety.temperatureVerified !== true ||
      safety.allergenClearanceVerified !== true ||
      safety.servingProtocolCompliant !== true ||
      safety.measurementPolicyCompliant !== true
    ) {
      throw new Error(`Công thức '${entry.recipeId}' có kiểm tra an toàn QA chưa hoàn tất hoặc không đạt tiêu chuẩn!`);
    }

    // Require approved recipe text rights
    if (entry.rights.recipeText !== 'approved') {
      throw new Error(`Công thức '${entry.recipeId}' chưa được cấp phép bản quyền văn bản!`);
    }

    // Require owner approval
    if (!entry.ownerApproval || !entry.ownerApproval.approvedBy || !entry.ownerApproval.approvedAt || !entry.ownerApproval.evidenceRef) {
      throw new Error(`Công thức '${entry.recipeId}' thiếu phê duyệt chính thức từ Project Owner!`);
    }

    // Require non-empty and unique sourceVariantIds (PUB-R02, PUB-R03)
    if (!entry.sourceVariantIds || entry.sourceVariantIds.length === 0) {
      throw new Error(`Công thức '${entry.recipeId}' có danh sách sourceVariantIds rỗng!`);
    }
    if (new Set(entry.sourceVariantIds).size !== entry.sourceVariantIds.length) {
      throw new Error(`Công thức '${entry.recipeId}' chứa sourceVariantIds bị trùng lặp!`);
    }

    // Check recipe file
    const recipeFile = join(recipesDir, `${entry.recipeId}.json`);
    let rawRecipe: unknown;
    try {
      rawRecipe = await readJson(recipeFile);
    } catch {
      throw new Error(`Không tìm thấy tệp công thức đã duyệt '${entry.recipeId}' tại '${recipeFile}'`);
    }

    // Validate Recipe v1 schema
    const recipeValidation = validateRecipe(rawRecipe);
    if (!recipeValidation.ok) {
      throw new Error(`Công thức '${entry.recipeId}' không hợp lệ theo Recipe schema v1: ${recipeValidation.errors.join('; ')}`);
    }

    const recipe = recipeValidation.value;

    // Verify exact content digest
    const calculatedDigest = sha256RecipeDigest(recipe);
    if (calculatedDigest !== entry.recipeContentDigest) {
      throw new Error(
        `Sai lệch mã băm (digest mismatch) cho công thức '${entry.recipeId}':\n` +
          `Manifest mong đợi: ${entry.recipeContentDigest}\n` +
          `Tính toán thực tế: ${calculatedDigest}\n` +
          `Nội dung công thức có thể đã bị sửa đổi sau khi được duyệt!`,
      );
    }

    projectedRecipes.push(recipe);
    for (const sId of recipe.sourceIds) {
      requiredSourceIds.add(sId);
    }
  }

  // 4. Project Associated Sources & Enforce Referential Integrity (PUB-R04, PUB-R05)
  const projectedSources: Source[] = [];
  for (const sId of requiredSourceIds) {
    const found = sourcesById.get(sId);
    if (!found) {
      throw new Error(`Nguồn tham chiếu '${sId}' trong công thức đã duyệt không tìm thấy trong danh mục nguồn ('${sourcesPath}')!`);
    }
    const sourceValidation = validateSource(found);
    if (!sourceValidation.ok) {
      throw new Error(`Nguồn tham chiếu '${sId}' không hợp lệ theo Source schema v1: ${sourceValidation.errors.join('; ')}`);
    }
    projectedSources.push(sourceValidation.value);
  }

  // 5. Generate Output Module
  await mkdir(dirname(outputPath), { recursive: true });

  const generatedTsContent = `// THIS FILE IS AUTOMATICALLY GENERATED BY scripts/build-public-catalog.ts. DO NOT EDIT DIRECTLY.
import type { Recipe, Source } from '../../domain/types.ts';

export const publicationManifestMeta = {
  manifestId: ${JSON.stringify(manifest.manifestId)},
  publishedAt: ${JSON.stringify(manifest.publishedAt)},
  approvedCount: ${manifest.approvedCount},
} as const;

export const publicRecipes: Recipe[] = ${JSON.stringify(projectedRecipes, null, 2)};

export const publicSources: Source[] = ${JSON.stringify(projectedSources, null, 2)};
`;

  await writeFile(outputPath, generatedTsContent, 'utf8');

  return {
    recipesCount: projectedRecipes.length,
    sourcesCount: projectedSources.length,
    outputPath,
  };
}

async function run(): Promise<void> {
  console.log('[build-catalog] Đang tạo public catalog projection từ publication manifest...');
  const res = await buildPublicCatalog();
  console.log(`[build-catalog] ✅ Thành công. Đã chiếu ${res.recipesCount} recipe(s) và ${res.sourcesCount} source(s) ra '${res.outputPath}'.`);
}

// Run CLI if invoked directly
if (process.argv[1] && process.argv[1].endsWith('build-public-catalog.ts')) {
  run().catch((err: unknown) => {
    console.error('[build-catalog] Lỗi:', err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
