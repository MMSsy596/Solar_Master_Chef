import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import {
  type DishResearchRequest,
  type DishResearchDossier,
  type RecipeCandidateResult,
  type ManualSourcePack,
  type ResearchProviderRegistry,
  MockSearchProvider,
  MockSourceFetchProvider,
  ManualProvider,
  RemoteSearchProvider,
  HttpSourceFetchProvider,
  RemoteLlmProvider,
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
  resume: boolean;
}

interface ResearchCheckpoint {
  slug: string;
  query: string;
  requestId: string;
  savedAt: string;
  stage: 'completed';
  dossier: DishResearchDossier;
  primaryRecipeCandidate: RecipeCandidateResult;
}

function parseArgs(args: string[]): CliArgs {
  const result: CliArgs = {
    name: '',
    maxVariants: 8,
    maxSources: 20,
    provider: 'mock',
    format: 'both',
    promptPack: false,
    resume: false,
  };

  for (let i = 0; i < args.length; i++) {
    const rawArg = args[i];
    let key = rawArg;
    let val: string | undefined = undefined;

    if (rawArg.startsWith('--') && rawArg.includes('=')) {
      const eqIdx = rawArg.indexOf('=');
      key = rawArg.slice(0, eqIdx);
      val = rawArg.slice(eqIdx + 1);
    }

    const nextVal = (): string => {
      if (val !== undefined) return val;
      if (i + 1 < args.length && !args[i + 1].startsWith('--')) {
        return args[++i];
      }
      return '';
    };

    if (key === '--name' || key === '--dish') {
      result.name = nextVal();
    } else if (key === '--servings') {
      const s = Number(nextVal());
      if (!Number.isNaN(s)) result.servings = s;
    } else if (key === '--variant') {
      result.variant = nextVal();
    } else if (key === '--max-variants') {
      const mv = Number(nextVal());
      if (!Number.isNaN(mv)) result.maxVariants = mv;
    } else if (key === '--max-sources') {
      const ms = Number(nextVal());
      if (!Number.isNaN(ms)) result.maxSources = ms;
    } else if (key === '--provider') {
      const p = nextVal().toLowerCase();
      if (p === 'mock' || p === 'manual' || p === 'remote') result.provider = p;
    } else if (key === '--input') {
      result.input = nextVal();
    } else if (key === '--out') {
      result.out = nextVal();
    } else if (key === '--format') {
      const f = nextVal().toLowerCase();
      if (f === 'json' || f === 'md' || f === 'both') result.format = f;
    } else if (key === '--prompt-pack') {
      result.promptPack = true;
    } else if (key === '--resume') {
      result.resume = true;
    }
  }

  return result;
}

async function run(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (!args.name) {
    console.error('Lỗi: Cần cung cấp tên món ăn qua đối số --name <tên món> hoặc --dish <tên món>');
    console.error('Ví dụ: npm run research:dish -- --dish "trứng chiên" --provider mock');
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
      sourceMetadata: manualProvider,
    };
  } else if (args.provider === 'remote') {
    const remoteLlm = new RemoteLlmProvider();
    registry = {
      search: new RemoteSearchProvider(),
      sourceFetch: new HttpSourceFetchProvider(),
      structuredAi: remoteLlm.isConfigured() ? remoteLlm : undefined,
    };
    if (!remoteLlm.isConfigured()) {
      console.log('[research] RESEARCH_LLM_ENDPOINT chưa được cấu hình. Chạy ở chế độ trích xuất suy luận deterministic fallback.');
    }
  } else {
    // Default 'mock'
    registry = {
      search: new MockSearchProvider(),
      sourceFetch: new MockSourceFetchProvider(),
    };
  }

  const checkpointDir = resolve(join('research', 'checkpoints'));
  const checkpointPath = join(checkpointDir, `${normalized.slug}.checkpoint.json`);

  let dossier: DishResearchDossier | null = null;
  let primaryRecipeCandidate: RecipeCandidateResult | null = null;

  if (args.resume) {
    try {
      const raw = await readFile(checkpointPath, 'utf8');
      const checkpoint = JSON.parse(raw) as ResearchCheckpoint;
      if (checkpoint.dossier && checkpoint.primaryRecipeCandidate) {
        console.log(`[research] Đang tiếp tục từ điểm lưu (checkpoint): ${checkpointPath}`);
        dossier = checkpoint.dossier;
        primaryRecipeCandidate = checkpoint.primaryRecipeCandidate;
      }
    } catch {
      console.log(`[research] Không tìm thấy điểm lưu trước đó hoặc không đọc được checkpoint, tiếp tục chạy mới.`);
    }
  }

  if (!dossier || !primaryRecipeCandidate) {
    const pipelineRes = await runResearchPipeline({
      request,
      providerRegistry: registry,
      structuredClaimsByUrl:
        args.provider === 'manual' ? (registry.search as ManualProvider).getStructuredClaimsMap() : undefined,
      budget: {
        maxSources: args.maxSources,
        maxVariants: args.maxVariants,
      },
    });
    dossier = pipelineRes.dossier;
    primaryRecipeCandidate = pipelineRes.primaryRecipeCandidate;

    // Save checkpoint for future resume
    try {
      await mkdir(checkpointDir, { recursive: true });
      const checkpoint: ResearchCheckpoint = {
        slug: normalized.slug,
        query: request.query,
        requestId: request.requestId,
        savedAt: new Date().toISOString(),
        stage: 'completed',
        dossier,
        primaryRecipeCandidate,
      };
      await writeFile(checkpointPath, JSON.stringify(checkpoint, null, 2), 'utf8');
      console.log(`[checkpoint] Đã lưu tiến trình tại: ${checkpointPath}`);
    } catch (checkpointErr) {
      console.warn(`[checkpoint] Không thể lưu checkpoint:`, checkpointErr);
    }
  }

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
