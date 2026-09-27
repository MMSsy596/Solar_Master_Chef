import { describe, expect, it } from 'vitest';
import { runResearchPipeline } from '../../src/research/pipeline.ts';
import { exportAiPromptPackage, serializeDossierMarkdown } from '../../src/research/serializers.ts';
import { MockSearchProvider, MockSourceFetchProvider } from '../../src/research/providers/mockProvider.ts';
import { ManualProvider } from '../../src/research/providers/manualProvider.ts';
import { validateDishResearchDossier } from '../../src/research/validators.ts';
import type { DishResearchRequest, ManualSourcePack } from '../../src/research/types.ts';

describe('C06: Research Pipeline & Serializers', () => {
  const sampleRequest: DishResearchRequest = {
    schemaVersion: 1,
    requestId: 'req-pipeline-test',
    query: 'trứng chiên',
    locale: 'vi-VN',
    requestedServings: 2,
    variantPolicy: { mode: 'discover', maxVariants: 5 },
    sourcePolicy: { maxSources: 5, maxSourcesPerVariant: 2, preferredLanguages: ['vi'], allowedSourceKinds: ['recipe'] },
    include: { variants: true, nutrition: true, safety: true, rights: true, outcome: true },
  };

  it('runs the full research pipeline in mock mode and outputs valid dossier schema', async () => {
    const result = await runResearchPipeline({
      request: sampleRequest,
      providerRegistry: {
        search: new MockSearchProvider(),
        sourceFetch: new MockSourceFetchProvider(),
      },
    });

    expect(result.dossier).toBeDefined();
    expect(result.dossier.dish.canonicalNameVi).toBe('Trứng Chiên');
    expect(result.dossier.sources.length).toBeGreaterThan(0);
    expect(result.dossier.variants.length).toBeGreaterThan(0);

    const validation = validateDishResearchDossier(result.dossier);
    expect(validation.ok).toBe(true);

    if (result.primaryRecipeCandidate.ok) {
      expect(result.primaryRecipeCandidate.publicationEligible).toBe(false);
      expect(result.primaryRecipeCandidate.recipe.status).toBe('draft');
    }
  });

  it('runs the pipeline in manual mode using a source pack', async () => {
    const pack: ManualSourcePack = {
      schemaVersion: 1,
      query: 'trứng chiên',
      generatedAt: '2026-09-27T00:00:00Z',
      sources: [
        {
          url: 'https://bep.vn/trung-chien',
          title: 'Công thức trứng chiên hành',
          excerpt: 'Chiên 2 quả trứng gà cùng 5ml nước mắm cho 2 người ăn.',
          sourceKind: 'recipe',
        },
      ],
    };

    const manual = new ManualProvider(pack);
    const result = await runResearchPipeline({
      request: sampleRequest,
      providerRegistry: {
        search: manual,
        sourceFetch: manual,
      },
    });

    expect(result.dossier.sources).toHaveLength(1);
    expect(result.dossier.sources[0].canonicalUrl).toBe('https://bep.vn/trung-chien');
  });

  it('serializes dossier into Markdown with all required sections (R30)', async () => {
    const { dossier } = await runResearchPipeline({
      request: sampleRequest,
      providerRegistry: {
        search: new MockSearchProvider(),
        sourceFetch: new MockSourceFetchProvider(),
      },
    });

    const md = serializeDossierMarkdown(dossier);
    expect(md).toContain('# Hồ sơ nghiên cứu món ăn: Trứng Chiên');
    expect(md).toContain('## 1. Tóm tắt nghiên cứu (Summary)');
    expect(md).toContain('## 2. Các biến thể phát hiện (Variants)');
    expect(md).toContain('## 3. Bất đồng dữ liệu (Conflicts)');
    expect(md).toContain('## 4. Điểm chưa rõ & Khoảng trống (Unknowns & Gaps)');
    expect(md).toContain('## 5. An toàn thực phẩm (Safety)');
    expect(md).toContain('## 6. Dinh dưỡng & Calo (Nutrition)');
    expect(md).toContain('## 7. Bản quyền & Khả năng tái sử dụng (Rights)');
    expect(md).toContain('## 8. Đánh giá chất lượng & Cổng kiểm duyệt (Quality Gate)');
    expect(md).toContain('Thành phẩm mong đợi');
  });

  it('exports an AI prompt package with invariants and untrusted source boundaries', async () => {
    const { dossier } = await runResearchPipeline({
      request: sampleRequest,
      providerRegistry: {
        search: new MockSearchProvider(),
        sourceFetch: new MockSourceFetchProvider(),
      },
    });

    const promptPkg = exportAiPromptPackage(sampleRequest, dossier.sources);
    expect(promptPkg).toContain('SOLAR MASTER CHEF - RESEARCH ENGINE PROMPT PACKAGE');
    expect(promptPkg).toContain('TUYỆT ĐỐI KHÔNG BỊA ĐẶT');
    expect(promptPkg).toContain('UNTRUSTED SOURCE DATA');
    expect(promptPkg).toContain('OUTPUT JSON SPECIFICATION');
  });
});
