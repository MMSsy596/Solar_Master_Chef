// @vitest-environment ./tests/jsdom-ssr-environment.ts
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { createApiApp } from '../../server/app';
import workerEntry from '../../server/worker';
import { NodeSqliteDriver } from '../../server/db/nodeSqliteDriver';
import type { CloudflareD1Database, CloudflareD1PreparedStatement } from '../../server/db/d1Driver';
import type { SqlParam } from '../../server/db/driver';
import { ensureCatalogDatabaseSeeded } from '../../server/db/seed';
import { CatalogRepository } from '../../server/repositories/catalogRepository';
import { CatalogPublicationService } from '../../server/services/catalogPublicationService';
import { defaultCatalogRevision } from '../../src/data/defaultCatalog';
import { seedRecipes } from '../../src/data/seedCatalog';
import { validateAnnotationIntegrity } from '../../src/data/fixtureAnnotations';
import { scheduleCooking, type StepSidecarAnnotation } from '../../src/domain/schedule';
import { allocateMenu } from '../../src/domain/allocate';
import { aggregateShopping } from '../../src/domain/shopping';
import { SEED_CANDIDATE_STEP_ANNOTATIONS } from '../../server/db/seedStepAnnotations';
import { validatePublicationManifest } from '../../src/research/validators';
import { EditorialStudioPage } from '../../src/features/editorial/EditorialStudioPage';
import { useLiveCatalog } from '../../src/hooks/useLiveCatalog';

const TEST_ADMIN_TOKEN = 'test-owner-secret-token-2026-secure';

function createD1MockOverNodeSqlite(sqliteDriver: NodeSqliteDriver): CloudflareD1Database {
  const makePrepared = (query: string, bound: SqlParam[] = []): CloudflareD1PreparedStatement => ({
    bind(...values: SqlParam[]) {
      return makePrepared(query, values);
    },
    async all<T = Record<string, unknown>>() {
      const results = await sqliteDriver.queryAll<Record<string, unknown>>(query, bound);
      return { results: results as T[] };
    },
    async first<T = Record<string, unknown>>() {
      const first = await sqliteDriver.queryFirst<Record<string, unknown>>(query, bound);
      return (first as T | null) ?? null;
    },
    async run() {
      const res = await sqliteDriver.execute(query, bound);
      return { meta: { changes: res.changes } };
    },
  });

  return {
    prepare(query: string) {
      return makePrepared(query);
    },
    async batch(statements: CloudflareD1PreparedStatement[]) {
      const out: unknown[] = [];
      for (const stmt of statements) {
        out.push(await stmt.run());
      }
      return out;
    },
    async exec(query: string) {
      await sqliteDriver.execScript(query);
      return {};
    },
  };
}

describe('Stage 6 — Multi-Runtime Hono Catalog & Editorial Publication API', () => {
  let driver: NodeSqliteDriver;
  let repo: CatalogRepository;
  let service: CatalogPublicationService;
  let adminToken: string | undefined;

  beforeEach(async () => {
    driver = new NodeSqliteDriver(':memory:');
    repo = new CatalogRepository(driver);
    await ensureCatalogDatabaseSeeded(repo, '2026-11-18T00:00:00.000Z');
    service = new CatalogPublicationService(repo, () => new Date('2026-11-18T02:00:00.000Z'));
    adminToken = TEST_ADMIN_TOKEN;
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await driver.close();
  });

  it('khởi tạo ở trạng thái safe-empty (approvedCount=0) với catalogRevision khớp tuyệt đối defaultCatalogRevision', async () => {
    const app = createApiApp({ service, getAdminToken: () => adminToken });

    const res = await app.request('/api/v1/catalog');
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(json.ok).toBe(true);
    expect(json.data.manifest.approvedCount).toBe(0);
    expect(json.data.ingredients).toHaveLength(10);
    expect(json.data.recipes).toEqual([]);
    expect(json.data.sources).toEqual([]);
    expect(json.data.catalogRevision).toBe(defaultCatalogRevision);

    // Direct lookup of unapproved candidate returns 404 fail-closed
    const draftLookup = await app.request('/api/v1/recipes/dish-thit-kho-trung');
    expect(draftLookup.status).toBe(404);
  });

  it('bảo vệ fail-closed cổng /api/v1/admin/* khi thiếu cấu hình SMC_ADMIN_TOKEN hoặc sai token', async () => {
    const app = createApiApp({ service, getAdminToken: () => adminToken });

    // 1. Unconfigured token -> 503 ADMIN_NOT_CONFIGURED
    adminToken = '';
    const unconfiguredRes = await app.request('/api/v1/admin/overview', {
      headers: { Authorization: `Bearer ${TEST_ADMIN_TOKEN}` },
    });
    expect(unconfiguredRes.status).toBe(503);
    expect((await unconfiguredRes.json()).code).toBe('ADMIN_NOT_CONFIGURED');

    // 2. Short weak token (< 16 chars) -> 503 ADMIN_NOT_CONFIGURED
    adminToken = 'short-token';
    const shortRes = await app.request('/api/v1/admin/overview', {
      headers: { Authorization: 'Bearer short-token' },
    });
    expect(shortRes.status).toBe(503);

    // 3. Valid server config, missing or wrong client token -> 401 UNAUTHORIZED
    adminToken = TEST_ADMIN_TOKEN;
    const missingAuth = await app.request('/api/v1/admin/overview');
    expect(missingAuth.status).toBe(401);

    const wrongAuth = await app.request('/api/v1/admin/overview', {
      headers: { Authorization: 'Bearer wrong-token-value-123456789' },
    });
    expect(wrongAuth.status).toBe(401);

    // 4. Correct token -> 200 OK with 24 candidate dishes
    const validAuth = await app.request('/api/v1/admin/overview', {
      headers: { Authorization: `Bearer ${TEST_ADMIN_TOKEN}` },
    });
    expect(validAuth.status).toBe(200);
    const overviewBody = await validAuth.json();
    expect(overviewBody.data.candidates.length).toBeGreaterThanOrEqual(20);
  });

  it('kiểm soát chặt chẽ luồng Gắn nguồn -> Phê duyệt Publish -> Kiểm tra giả mạo digest -> Thu hồi Revoke', async () => {
    const app = createApiApp({ service, getAdminToken: () => adminToken });
    const authHeaders = {
      Authorization: `Bearer ${TEST_ADMIN_TOKEN}`,
      'Content-Type': 'application/json',
    };

    // Attempt to publish a sourceless candidate ('dish-bo-xao-hanh-tay') must fail with 422
    const prematurePublish = await app.request('/api/v1/admin/publications/publish', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        recipeId: 'dish-bo-xao-hanh-tay',
        reviewer: 'QA Chef Lan',
        qaEvidenceRefs: ['github:issue-comment:MMSsy596/Solar_Master_Chef#72:101'],
        safetyCheck: {
          temperatureVerified: true,
          allergenClearanceVerified: true,
          servingProtocolCompliant: true,
          measurementPolicyCompliant: true,
        },
        rights: {
          recipeText: 'approved',
          images: 'none',
          license: 'link-only editorial',
          evidenceRefs: ['github:issue-comment:MMSsy596/Solar_Master_Chef#62:101'],
        },
        ownerApproval: {
          approvedBy: 'Project Owner',
          evidenceRef: 'github:issue-comment:MMSsy596/Solar_Master_Chef#80:101',
        },
      }),
    });
    expect(prematurePublish.status).toBe(422);
    expect((await prematurePublish.json()).code).toBe('MISSING_PROVENANCE_SOURCE');

    // Attach verified source to 'dish-bo-xao-hanh-tay'
    const attachRes = await app.request('/api/v1/admin/recipes/dish-bo-xao-hanh-tay/sources', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        id: 'src-bo-xao-verified',
        title: 'Biên bản thử nghiệm bếp nội bộ — Bò xào hành tây',
        url: 'https://example.org/recipes/bo-xao-hanh-tay',
        rightsStatus: 'permission-granted',
        rightsEvidence: 'Biên soạn nội bộ',
      }),
    });
    expect(attachRes.status).toBe(200);

    // Reject if any safetyCheck boolean is false
    const unsafePublish = await app.request('/api/v1/admin/publications/publish', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        recipeId: 'dish-bo-xao-hanh-tay',
        reviewer: 'QA Chef Lan',
        qaEvidenceRefs: ['github:issue-comment:MMSsy596/Solar_Master_Chef#72:101'],
        safetyCheck: {
          temperatureVerified: true,
          allergenClearanceVerified: false,
          servingProtocolCompliant: true,
          measurementPolicyCompliant: true,
        },
        rights: {
          recipeText: 'approved',
          images: 'none',
          license: 'permission-granted',
          evidenceRefs: ['github:issue-comment:MMSsy596/Solar_Master_Chef#62:101'],
        },
        ownerApproval: {
          approvedBy: 'Project Owner',
          evidenceRef: 'github:issue-comment:MMSsy596/Solar_Master_Chef#80:101',
        },
      }),
    });
    expect(unsafePublish.status).toBe(400);

    // Valid publish succeeds atomically
    const publishRes = await app.request('/api/v1/admin/publications/publish', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        recipeId: 'dish-bo-xao-hanh-tay',
        reviewer: 'QA Chef Lan',
        qaEvidenceRefs: ['github:issue-comment:MMSsy596/Solar_Master_Chef#72:101'],
        safetyCheck: {
          temperatureVerified: true,
          allergenClearanceVerified: true,
          servingProtocolCompliant: true,
          measurementPolicyCompliant: true,
        },
        rights: {
          recipeText: 'approved',
          images: 'none',
          license: 'permission-granted',
          evidenceRefs: ['github:issue-comment:MMSsy596/Solar_Master_Chef#62:101'],
        },
        ownerApproval: {
          approvedBy: 'Project Owner',
          evidenceRef: 'github:issue-comment:MMSsy596/Solar_Master_Chef#80:101',
        },
      }),
    });
    expect(publishRes.status).toBe(200);

    // Public catalog now contains 1 approved recipe + promoted ingredients + source
    const publicRes = await app.request('/api/v1/catalog');
    const publicJson = await publicRes.json();
    expect(publicJson.data.manifest.approvedCount).toBe(1);
    expect(publicJson.data.recipes).toHaveLength(1);
    expect(publicJson.data.recipes[0].id).toBe('dish-bo-xao-hanh-tay');
    expect(publicJson.data.recipes[0].status).toBe('published');
    expect(publicJson.data.catalogRevision).not.toBe(defaultCatalogRevision);
    const beefIng = publicJson.data.ingredients.find(
      (i: { id: string }) => i.id === 'beef-sirloin-raw',
    );
    expect(beefIng).toBeDefined();

    // Live catalog bundle enforces ADR-009 review confirmation AND passes strict T06 allocateMenu + T07 aggregateShopping referential integrity
    const publishedRecipe = publicJson.data.recipes[0];
    const reviewOverrides: Record<string, { value: number; unit: 'g' | 'ml' }> = {};
    for (const line of publishedRecipe.ingredients) {
      if (line.scaling === 'review') {
        reviewOverrides[line.ingredientId] = {
          value: line.quantity.value,
          unit: line.quantity.unit,
        };
      }
    }

    const liveAlloc = allocateMenu({
      catalog: {
        ingredients: publicJson.data.ingredients,
        recipes: publicJson.data.recipes,
        sources: publicJson.data.sources,
      },
      selections: [
        {
          schemaVersion: 1,
          selectionId: 'sel-test-1',
          recipeId: 'dish-bo-xao-hanh-tay',
          servings: publishedRecipe.baseServings,
          overrides: reviewOverrides,
        },
      ],
      inventorySnapshot: [
        {
          schemaVersion: 1,
          id: 'lot-beef-1',
          ingredientId: 'beef-sirloin-raw',
          form: beefIng.form,
          stock: { kind: 'known', quantity: { value: 100, unit: 'g' } },
          safetyStatus: 'safe',
        },
      ],
      snapshotId: 'snap-api-test',
      asOfDate: '2026-11-18',
    });
    expect(liveAlloc.ok ? [] : liveAlloc.errors).toEqual([]);
    expect(liveAlloc.ok).toBe(true);
    if (liveAlloc.ok) {
      const livePlan = aggregateShopping({
        allocation: liveAlloc.value,
        ingredients: publicJson.data.ingredients,
        sources: publicJson.data.sources,
        reviewedPacks: [],
        eligibleSelectionIds: ['sel-test-1'],
      });
      expect(livePlan.ok).toBe(true);
    }

    // Exported manifest passes strict validatePublicationManifest
    const manifestRes = await app.request('/api/v1/admin/manifest', {
      headers: { Authorization: `Bearer ${TEST_ADMIN_TOKEN}` },
    });
    const manifestBody = await manifestRes.json();
    const manifestValidation = validatePublicationManifest(manifestBody.manifest);
    expect(manifestValidation.ok).toBe(true);

    // Tamper simulation: mutate recipe title directly in DB without re-publishing -> fail-closed hides tampered recipe!
    const row = await repo.getRecipeById('dish-bo-xao-hanh-tay');
    const tampered = { ...row!.recipe, titleVi: 'Bị sửa trái phép ngoài luồng' };
    await driver.execute('UPDATE recipes SET data_json = ? WHERE id = ?', [
      JSON.stringify(tampered),
      'dish-bo-xao-hanh-tay',
    ]);

    const afterTamperRes = await app.request('/api/v1/catalog');
    const afterTamperJson = await afterTamperRes.json();
    expect(afterTamperJson.data.recipes).toEqual([]);
    expect(afterTamperJson.data.manifest.approvedCount).toBe(0);

    // Restore original JSON and test official Revoke endpoint
    await driver.execute('UPDATE recipes SET data_json = ? WHERE id = ?', [
      JSON.stringify(row!.recipe),
      'dish-bo-xao-hanh-tay',
    ]);

    const revokeRes = await app.request('/api/v1/admin/publications/revoke', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        recipeId: 'dish-bo-xao-hanh-tay',
        actor: 'Project Owner',
        reason: 'Tạm gỡ để cập nhật hình thức sơ chế',
      }),
    });
    expect(revokeRes.status).toBe(200);

    const postRevokeCatalog = await (await app.request('/api/v1/catalog')).json();
    expect(postRevokeCatalog.data.recipes).toEqual([]);
    expect(postRevokeCatalog.data.manifest.approvedCount).toBe(0);
  });

  it('chạy đồng nhất trên Cloudflare Workers + D1 entrypoint (worker.ts)', async () => {
    const d1Db = createD1MockOverNodeSqlite(driver);
    const assetFetch = vi.fn(async () => new Response('<html>SPA</html>', { status: 200 }));

    const healthRes = await workerEntry.fetch(new Request('https://chef.workers.dev/api/v1/health'), {
      DB: d1Db,
      ASSETS: { fetch: assetFetch },
      SMC_ADMIN_TOKEN: TEST_ADMIN_TOKEN,
    });
    expect(healthRes.status).toBe(200);
    const healthJson = await healthRes.json();
    expect(healthJson.ok).toBe(true);
    expect(healthJson.approvedCount).toBe(0);

    // Non-API path delegates to ASSETS SPA binding
    const spaRes = await workerEntry.fetch(new Request('https://chef.workers.dev/tu-dien'), {
      DB: d1Db,
      ASSETS: { fetch: assetFetch },
      SMC_ADMIN_TOKEN: TEST_ADMIN_TOKEN,
    });
    expect(spaRes.status).toBe(200);
    expect(assetFetch).toHaveBeenCalledTimes(1);
  });

  it('tích hợp Frontend EditorialStudioPage + useLiveCatalog đồng bộ tức thì sau khi duyệt', async () => {
    const app = createApiApp({ service, getAdminToken: () => TEST_ADMIN_TOKEN });

    vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const fullUrl = new URL(rawUrl, 'http://localhost');
      return app.request(fullUrl.href, init);
    });

    function Harness() {
      const live = useLiveCatalog({ enableInTest: true });
      return (
        <div>
          <div data-testid="live-recipe-count">{live.catalog.recipes.length}</div>
          <EditorialStudioPage onCatalogChanged={live.refreshCatalog} />
        </div>
      );
    }

    render(<Harness />);
    expect(screen.getByTestId('live-recipe-count')).toHaveTextContent('0');

    const tokenInput = screen.getByPlaceholderText(/Nhập SMC_ADMIN_TOKEN/i);
    fireEvent.change(tokenInput, { target: { value: TEST_ADMIN_TOKEN } });
    fireEvent.click(screen.getByRole('button', { name: /Kết nối cổng quản trị/i }));

    // Select 'dish-thit-kho-trung' (which already has canonical source 'src-recipe-11')
    const candidateBtn = await screen.findByTestId('candidate-row-dish-thit-kho-trung');
    fireEvent.click(candidateBtn);

    const checkboxes = screen.getAllByRole('checkbox');
    for (const cb of checkboxes) {
      fireEvent.click(cb);
    }

    fireEvent.change(screen.getByPlaceholderText(/Người kiểm duyệt QA/i), {
      target: { value: 'Chef Minh' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Mã biên bản QA/i), {
      target: { value: 'github:issue-comment:MMSsy596/Solar_Master_Chef#72:11' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Mã bằng chứng bản quyền/i), {
      target: { value: 'github:issue-comment:MMSsy596/Solar_Master_Chef#62:11' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Chủ dự án phê duyệt/i), {
      target: { value: 'Chủ dự án' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Mã phê duyệt Chủ dự án/i), {
      target: { value: 'github:issue-comment:MMSsy596/Solar_Master_Chef#80:11' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Phê duyệt & Xuất bản lên Public/i }));

    await waitFor(() => {
      expect(screen.getByTestId('live-recipe-count')).toHaveTextContent('1');
    });
    expect(screen.getByTestId('editorial-published-count')).toHaveTextContent('1');
  });

  it('toàn bộ 24 công thức ứng viên và bảng chú thích bước nấu (SEED_CANDIDATE_STEP_ANNOTATIONS) đạt chuẩn T09 DAG READY không nhiễm chéo sống-chín', () => {
    const plainAnnotations: Record<string, Record<string, StepSidecarAnnotation>> = {};
    for (const [recId, stepMap] of Object.entries(SEED_CANDIDATE_STEP_ANNOTATIONS)) {
      plainAnnotations[recId] = { ...stepMap };
    }

    const integrity = validateAnnotationIntegrity({ recipes: seedRecipes }, plainAnnotations);
    expect(integrity.ok, integrity.errors.join('; ')).toBe(true);

    for (const r of seedRecipes) {
      const stepMap = plainAnnotations[r.id];
      expect(stepMap, `Missing step annotations for ${r.id}`).toBeDefined();

      const sidecarForSelection: Record<string, StepSidecarAnnotation> = {};
      for (const st of r.steps) {
        expect(stepMap![st.id], `Missing step annotation ${r.id}:${st.id}`).toBeDefined();
        sidecarForSelection[`sel-test:${st.id}`] = stepMap![st.id]!;
      }

      const sched = scheduleCooking({
        catalog: { recipes: [r] },
        selections: [{ schemaVersion: 1, selectionId: 'sel-test', recipeId: r.id, servings: r.baseServings }],
        startTimeIso: '2026-11-18T03:00:00.000Z',
        timeZone: 'Asia/Ho_Chi_Minh',
        sidecarAnnotations: sidecarForSelection,
      });

      expect(sched.ok).toBe(true);
      if (sched.ok) {
        expect(
          sched.value.status,
          `Schedule for ${r.id} was ${sched.value.status}: ${sched.value.errors.join('; ')}`,
        ).toBe('READY');
        expect(sched.value.timeline?.length).toBe(r.steps.length);
      }
    }
  });
});
