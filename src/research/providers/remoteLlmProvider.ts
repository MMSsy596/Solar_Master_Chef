import type { StructuredAiProvider } from './types.ts';
import { ResearchError } from '../errors.ts';

export interface RemoteLlmConfig {
  endpoint?: string;
  apiKey?: string;
  model?: string;
}

export class RemoteLlmProvider implements StructuredAiProvider {
  readonly name = 'remote-llm';
  private readonly endpoint?: string;
  private readonly apiKey?: string;
  private readonly model: string;

  constructor(config?: RemoteLlmConfig) {
    this.endpoint = config?.endpoint ?? (typeof process !== 'undefined' ? process.env?.RESEARCH_LLM_ENDPOINT : undefined);
    this.apiKey = config?.apiKey ?? (typeof process !== 'undefined' ? process.env?.RESEARCH_LLM_API_KEY : undefined);
    this.model = config?.model ?? (typeof process !== 'undefined' ? process.env?.RESEARCH_LLM_MODEL : undefined) ?? 'gpt-4o-mini';
  }

  isConfigured(): boolean {
    return Boolean(this.endpoint && this.endpoint.trim());
  }

  async generateJson<T>(input: { task: string; schemaName: string; payload: unknown }): Promise<T> {
    if (!this.isConfigured()) {
      throw new ResearchError(
        'PROVIDER_NOT_CONFIGURED',
        'Dịch vụ AI cấu trúc từ xa (LLM API) chưa được cấu hình. Hãy cấu hình biến môi trường RESEARCH_LLM_ENDPOINT hoặc sử dụng chế độ manual / mock.',
      );
    }

    try {
      const response = await fetch(this.endpoint!, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {}),
        },
        body: JSON.stringify({
          model: this.model,
          task: input.task,
          schemaName: input.schemaName,
          payload: input.payload,
        }),
      });

      if (!response.ok) {
        throw new ResearchError('AI_INVALID_JSON', `Dịch vụ LLM trả về mã HTTP ${response.status}`, {
          isTransient: response.status >= 500 || response.status === 429,
        });
      }

      const json = (await response.json()) as T;
      return json;
    } catch (err: unknown) {
      if (err instanceof ResearchError) throw err;
      throw new ResearchError('AI_INVALID_JSON', `Lỗi khi gọi hoặc phân tích kết quả từ dịch vụ LLM: ${err instanceof Error ? err.message : String(err)}`, {
        isTransient: true,
      });
    }
  }
}
