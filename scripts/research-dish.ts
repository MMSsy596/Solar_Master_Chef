import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import {
  type DishResearchRequest,
  type ManualSourcePack,
  type ResearchProviderRegistry,
  MockSearchProvider,
  MockSourceFetchProvider,
  ManualProvider,
  RemoteSearchProvider,
  HttpSourceFetchProvider,
  normalizeDishQuery,
  runResearchPipeline,
  serializeDossierMarkdown,
  exportAiPromptPackage,
  validateResearchSourcePack,
} from '../src/research/index.ts';

interface CliArgs {
  name: string;
  servings?: number;
  variant?: string;
  maxVariants: number;
  maxSources: number;
  provider: 'mock' | 'manual' | 'remote';
  input?: string;
  out?: string;
  format: 'json' | 'md' | 'both';
  promptPack: boolean;
}

function parseArgs(args: string[]): CliArgs {
  const result: CliArgs = {
    name: '',
    maxVariants: 8,
    maxSources: 20,
    provider: 'mock',
    format: 'both',
    promptPack: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--name' && i + 1 < args.length) {
      result.name = args[++i];
    } else if (arg === '--servings' && i + 1 < args.length) {
      result.servings = Number(args[++i]);
    } else if (arg === '--variant' && i + 1 < args.length) {
      result.variant = args[++i];
    } else if (arg === '--max-variants' && i + 1 < args.length) {
      result.maxVariants = Number(args[++i]);
    } else if (arg === '--max-sources' && i + 1 < args.length) {
      result.maxSources = Number(args[++i]);
    } else if (arg === '--provider' && i + 1 < args.length) {
      const p = args[++i].toLowerCase();
      if (p === 'mock' || p === 'manual' || p === 'remote') result.provider = p;
    } else if (arg === '--input' && i + 1 < args.length) {
      result.input = args[++i];
    } else if (arg === '--out' && i + 1 < args.length) {
      result.out = args[++i];
    } else if (arg === '--format' && i + 1 < args.length) {
      const f = args[++i].toLowerCase();
      if (f === 'json' || f === 'md' || f === 'both') result.format = f;
    } else if (arg === '--prompt-pack') {
      result.promptPack = true;
    }
  }

  return result;
}

async function run(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (!args.name) {
    console.error('Lỗi: Cần cung cấp tên món ăn qua đối số --name <tên món>');
    console.error('Ví dụ: npm run research:dish -- --name "trứng chiên" --provider mock');
    process.exit(1);
  }

  const normalized = normalizeDishQuery(args.name);
  console.log(`[research] Bắt đầu nghiên cứu món: "${normalized.displayQuery}" (slug: ${normalized.slug})`);
  console.log(`[research] Chế độ provider: ${args.provider.toUpperCase()}`);

  const requestId = `req-${normalized.slug}-${Date.now().toString(36)}`;
  const request: DishResearchRequest = {
    schemaVersion: 1,
    requestId,
    query: normalized.displayQuery,
    locale: 'vi-VN',
    requestedServings: args.servings,
    variantPolicy: {
      mode: args.variant ? 'explicit' : 'discover',
      names: args.variant ? [args.variant] : undefined,
      maxVariants: args.maxVariants,
    },
    sourcePolicy: {
      maxSources: args.maxSources,
      maxSourcesPerVariant: 5,
      preferredLanguages: ['vi'],
      allowedSourceKinds: ['recipe', 'official-safety', 'nutrition'],
    },
    include: {
      variants: true,
      nutrition: true,
      safety: true,
      rights: true,
      outcome: true,
    },
  };

  let registry: ResearchProviderRegistry;

  if (args.provider === 'manual') {
    if (!args.input) {
      console.error('Lỗi: Chế độ manual yêu cầu cung cấp đường dẫn tệp gói nguồn qua --input <path>');
      process.exit(1);
    }
    const inputPath = resolve(args.input);
    const content = JSON.parse(await readFile(inputPath, 'utf8')) as unknown;
    const validatedPack = validateResearchSourcePack(content);
    if (!validatedPack.ok) {
      console.error('Lỗi: Tệp gói nguồn không hợp lệ theo schema:');
      for (const err of validatedPack.errors) console.error(`  - ${err}`);
      process.exit(1);
    }
    const manualProvider = new ManualProvider(validatedPack.value as ManualSourcePack);
    registry = {
      search: manualProvider,
      sourceFetch: manualProvider,
    };
  } else if (args.provider === 'remote') {
    registry = {
      search: new RemoteSearchProvider(),
      sourceFetch: new HttpSourceFetchProvider(),
    };
  } else {
    // Default 'mock'
    registry = {
      search: new MockSearchProvider(),
      sourceFetch: new MockSourceFetchProvider(),
    };
  }

  const { dossier, primaryRecipeCandidate } = await runResearchPipeline({
    request,
    providerRegistry: registry,
  });

  console.log(`[research] Hoàn thành pipeline.`);
  console.log(`[research] Tìm thấy và xử lý: ${dossier.sources.length} nguồn`);
  console.log(`[research] Phân nhóm: ${dossier.variants.length} biến thể`);
  console.log(`[research] Bất đồng dữ liệu: ${dossier.conflicts.length}`);
  console.log(`[research] Trạng thái hồ sơ: ${dossier.status.toUpperCase()}`);

  const outDir = resolve(args.out ?? join('research', 'exports', normalized.slug));
  await mkdir(outDir, { recursive: true });

  if (args.format === 'json' || args.format === 'both') {
    const jsonPath = join(outDir, 'dossier.json');
    await writeFile(jsonPath, JSON.stringify(dossier, null, 2), 'utf8');
    console.log(`[export] Đã ghi: ${jsonPath}`);

    const sourcesPath = join(outDir, 'sources.json');
    await writeFile(sourcesPath, JSON.stringify(dossier.sources, null, 2), 'utf8');

    const conflictsPath = join(outDir, 'conflicts.json');
    await writeFile(conflictsPath, JSON.stringify(dossier.conflicts, null, 2), 'utf8');
  }

  if (args.format === 'md' || args.format === 'both') {
    const mdPath = join(outDir, 'dossier.md');
    const mdContent = serializeDossierMarkdown(dossier);
    await writeFile(mdPath, mdContent, 'utf8');
    console.log(`[export] Đã ghi: ${mdPath}`);
  }

  if (primaryRecipeCandidate.ok) {
    const candidateDir = join(outDir, 'candidate-recipes');
    await mkdir(candidateDir, { recursive: true });
    const candidatePath = join(candidateDir, `${primaryRecipeCandidate.recipe.id}.json`);
    await writeFile(candidatePath, JSON.stringify(primaryRecipeCandidate.recipe, null, 2), 'utf8');
    console.log(`[export] Đã ghi công thức dự tuyển: ${candidatePath}`);
  }

  if (args.promptPack) {
    const promptPath = join(outDir, 'prompt-package.txt');
    const promptText = exportAiPromptPackage(request, dossier.sources);
    await writeFile(promptPath, promptText, 'utf8');
    console.log(`[export] Đã xuất gói prompt AI: ${promptPath}`);
  }

  console.log(`[research] Xong. Kết quả lưu tại: ${outDir}`);
}

run().catch((err: unknown) => {
  console.error('[research] Lỗi thực thi:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
