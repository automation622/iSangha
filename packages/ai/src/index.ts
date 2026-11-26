export * from './types';
export * from './guardrails';
export * from './service';
export { createMockAdapter } from './adapters/mock';
export { createOpenAiAdapter } from './adapters/openai';
export { cosineSimilarity } from './math';

import { createMockAdapter } from './adapters/mock';
import { createOpenAiAdapter } from './adapters/openai';
import { AiService } from './service';

export function createAiServiceFromEnv(env: NodeJS.ProcessEnv = process.env): AiService {
  const adapterType = env.AI_ADAPTER ?? 'mock';
  if (adapterType === 'openai') {
    const baseUrl = env.AI_BASE_URL;
    const apiKey = env.AI_API_KEY;
    const model = env.AI_MODEL ?? 'gpt-4o-mini';
    if (!baseUrl || !apiKey) throw new Error('AI_BASE_URL and AI_API_KEY required for openai adapter');
    return new AiService({
      adapter: createOpenAiAdapter({
        baseUrl,
        apiKey,
        model,
        embedModel: env.AI_EMBED_MODEL ?? model,
      }),
    });
  }
  return new AiService({ adapter: createMockAdapter() });
}