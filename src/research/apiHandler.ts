import type {
  DishResearchRequest,
  ManualSourcePack,
} from './types.ts';
import type { ResearchProviderRegistry } from './providers/types.ts';
import { type ResearchBudget, type ResearchPipelineResult, runResearchPipeline } from './pipeline.ts';
import { normalizeDishQuery } from './normalizeDishQuery.ts';
import { MockSearchProvider, MockSourceFetchProvider } from './providers/mockProvider.ts';
import { ManualProvider } from './providers/manualProvider.ts';
import { RemoteSearchProvider } from './providers/remoteSearchProvider.ts';
import { HttpSourceFetchProvider } from './providers/sourceFetchProvider.ts';
import { RemoteLlmProvider } from './providers/remoteLlmProvider.ts';
import { validateResearchSourcePack } from './validators.ts';
import { ResearchError } from './errors.ts';

export interface ApiResearchRequest {
  query: string;
  servings?: number;
  variant?: string;
  maxVariants?: number;
  maxSources?: number;
  provider?: 'mock' | 'manual' | 'remote';
  sourcePack?: ManualSourcePack;
  budget?: ResearchBudget;
}

export interface ApiResearchResponse {
  ok: boolean;
  status: number;
  data?: ResearchPipelineResult;
  error?: string;
  details?: string[];
}

export interface ApiHandlerOptions {
  providerRegistry?: ResearchProviderRegistry;
  defaultProvider?: 'mock' | 'manual' | 'remote';
}

/**
 * Host-neutral JSON processor for research requests.
 * Can be called from any server framework (Node, Vite dev server, serverless, Cloudflare, etc.).
 */
export async function handleResearchJson(
  payload: unknown,
  options?: ApiHandlerOptions,
): Promise<ApiResearchResponse> {
  if (!payload || typeof payload !== 'object') {
    return {
      ok: false,
      status: 400,
      error: 'Yêu cầu không hợp lệ: body phải là đối tượng JSON.',
    };
  }

  const req = payload as Partial<ApiResearchRequest>;

  if (typeof req.query !== 'string' || !req.query.trim()) {
    return {
      ok: false,
      status: 400,
      error: 'Thiếu trường bắt buộc "query" (tên món ăn nghiên cứu).',
    };
  }

  const normalized = normalizeDishQuery(req.query);
  const maxVariants = Math.max(1, Math.min(req.maxVariants ?? 8, 20));
  const maxSources = Math.max(1, Math.min(req.maxSources ?? 20, 50));
  const provider = req.provider ?? options?.defaultProvider ?? 'mock';

  const researchRequest: DishResearchRequest = {
    schemaVersion: 1,
    requestId: `api-${normalized.slug}-${Date.now().toString(36)}`,
    query: normalized.displayQuery,
    locale: 'vi-VN',
    requestedServings: req.servings && req.servings > 0 ? req.servings : undefined,
    variantPolicy: {
      mode: req.variant ? 'explicit' : 'discover',
      names: req.variant ? [req.variant] : undefined,
      maxVariants,
    },
    sourcePolicy: {
      maxSources,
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

  if (options?.providerRegistry) {
    registry = options.providerRegistry;
  } else if (provider === 'manual') {
    if (!req.sourcePack) {
      return {
        ok: false,
        status: 400,
        error: 'Chế độ "manual" yêu cầu cung cấp "sourcePack" trong body.',
      };
    }
    const validation = validateResearchSourcePack(req.sourcePack);
    if (!validation.ok) {
      return {
        ok: false,
        status: 400,
        error: 'SourcePack không hợp lệ theo schema.',
        details: validation.errors,
      };
    }
    const manual = new ManualProvider(validation.value as ManualSourcePack);
    registry = { search: manual, sourceFetch: manual, sourceMetadata: manual };
  } else if (provider === 'remote') {
    const remoteLlm = new RemoteLlmProvider();
    registry = {
      search: new RemoteSearchProvider(),
      sourceFetch: new HttpSourceFetchProvider(),
      structuredAi: remoteLlm.isConfigured() ? remoteLlm : undefined,
    };
  } else {
    // Default mock
    registry = {
      search: new MockSearchProvider(),
      sourceFetch: new MockSourceFetchProvider(),
    };
  }

  const structuredClaimsByUrl =
    provider === 'manual' && 'getStructuredClaimsMap' in registry.search
      ? (registry.search as ManualProvider).getStructuredClaimsMap()
      : undefined;

  try {
    const result = await runResearchPipeline({
      request: researchRequest,
      providerRegistry: registry,
      structuredClaimsByUrl,
      budget: req.budget,
    });

    return {
      ok: true,
      status: 200,
      data: result,
    };
  } catch (err: unknown) {
    if (err instanceof ResearchError) {
      return {
        ok: false,
        status: 400,
        error: err.message,
        details: [err.code],
      };
    }
    return {
      ok: false,
      status: 500,
      error: err instanceof Error ? err.message : 'Lỗi hệ thống khi nghiên cứu món ăn.',
    };
  }
}

/**
 * Standard Web Fetch API Request/Response handler (host-neutral).
 * Compatible with standard Request / Response in browsers, Node.js 18+, Edge Workers, etc.
 */
export async function handleResearchApiRequest(
  request: Request,
  options?: ApiHandlerOptions,
): Promise<Response> {
  const url = new URL(request.url, 'http://localhost');

  // Simple health check endpoint
  if (request.method === 'GET' && (url.pathname === '/health' || url.pathname.endsWith('/health'))) {
    return new Response(
      JSON.stringify({ ok: true, status: 200, message: 'Solar Master Chef Research API ready' }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }

  if (request.method !== 'POST') {
    return new Response(
      JSON.stringify({ ok: false, status: 405, error: 'Phương thức không được hỗ trợ. Vui lòng dùng POST.' }),
      {
        status: 405,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ ok: false, status: 400, error: 'Định dạng JSON trong body không hợp lệ.' }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }

  const result = await handleResearchJson(body, options);

  return new Response(JSON.stringify(result), {
    status: result.status,
    headers: { 'Content-Type': 'application/json' },
  });
}
