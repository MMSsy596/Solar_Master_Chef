import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { validatePublicationManifest } from '../src/research/validators.ts';
import { sha256RecipeDigest } from '../src/publication/canonicalRecipe.ts';
import type { Recipe } from '../src/domain/types.ts';

const MAX_JSON_BYTES = 2_000_000;

async function readJson<T>(file: string): Promise<T> {
  const metadata = await stat(file);
  if (metadata.size > MAX_JSON_BYTES) throw new Error(`${file}: JSON vượt quá giới hạn 2 MB`);
  return JSON.parse(await readFile(file, 'utf8')) as T;
}

async function run(): Promise<void> {
  const [, , option, manifestArg] = process.argv;
  const manifestFile =
    option === '--manifest' && manifestArg ? resolve(manifestArg) : resolve('content', 'publication-manifest.json');

  console.log(`[manifest-validator] Đang kiểm tra manifest: ${manifestFile}`);

  let manifestRaw: unknown;
  try {
    manifestRaw = await readJson(manifestFile);
  } catch (err: unknown) {
    console.error(
      `[manifest-validator] Không thể đọc tệp manifest: ${err instanceof Error ? err.message : String(err)}`,
    );
    process.exit(1);
  }

  const result = validatePublicationManifest(manifestRaw);
  if (!result.ok) {
    console.error(`[manifest-validator] Cấu trúc manifest KHÔNG HỢP LỆ:`);
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  const manifest = result.value;
  console.log(
    `[manifest-validator] Schema v1 hợp lệ. Manifest ID: '${manifest.manifestId}', Ngày phát hành: ${manifest.publishedAt}, Số lượng duyệt: ${manifest.approvedCount}, Tổng số bản ghi: ${manifest.entries.length}`,
  );

  const errors: string[] = [];

  for (let i = 0; i < manifest.entries.length; i++) {
    const entry = manifest.entries[i];
    const pathPrefix = `entries[${i}] (${entry.recipeId})`;

    // Check recipe file existence in content/recipes
    const recipePath = resolve('content', 'recipes', `${entry.recipeId}.json`);
    let recipe: Recipe;
    try {
      recipe = await readJson<Recipe>(recipePath);
    } catch {
      errors.push(`${pathPrefix}: Không tìm thấy tệp công thức tại '${recipePath}'`);
      continue;
    }

    // Verify canonical digest
    const calculatedDigest = sha256RecipeDigest(recipe);
    if (calculatedDigest !== entry.recipeContentDigest) {
      errors.push(
        `${pathPrefix}: Mã băm nội dung KHÔNG KHỚP! ` +
          `Kỳ vọng: '${entry.recipeContentDigest}', Thực tế tính toán: '${calculatedDigest}'. ` +
          `Có thể nội dung công thức đã bị chỉnh sửa sau khi được phê duyệt.`,
      );
    }

    // Check QA approval decision
    if (entry.qa.decision !== 'approved') {
      errors.push(`${pathPrefix}: Quyết định QA phải là 'approved'`);
    }

    // Check Rights decision
    if (entry.rights.recipeText !== 'approved') {
      errors.push(`${pathPrefix}: Quyền văn bản recipeText phải là 'approved'`);
    }
  }

  if (errors.length > 0) {
    console.error(`[manifest-validator] Phát hiện lỗi kiểm định thẩm quyền:`);
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  if (manifest.approvedCount === 0) {
    console.log(
      `[manifest-validator] ✅ Manifest hợp lệ ở trạng thái SAFE-EMPTY (0 công thức được cấp phép). Không có rò rỉ dữ liệu.`,
    );
  } else {
    console.log(`[manifest-validator] ✅ Toàn bộ ${manifest.approvedCount} công thức đã được thẩm định tính băm và quyền thành công.`);
  }
}

run().catch((err: unknown) => {
  console.error('[manifest-validator] Lỗi không mong muốn:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
