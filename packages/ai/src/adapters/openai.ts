import type { AiAdapter } from '../types';

type Config = { baseUrl: string; apiKey: string; model: string; embedModel: string };

export function createOpenAiAdapter(config: Config): AiAdapter {
  const headers = {
    Authorization: `Bearer ${config.apiKey}`,
    'Content-Type': 'application/json',
  };

  return {
    async embed(texts) {
      const res = await fetch(`${config.baseUrl}/embeddings`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model: config.embedModel, input: texts }),
      });
      if (!res.ok) throw new Error(`embed failed: ${res.status}`);
      const data = (await res.json()) as { data: { embedding: number[] }[] };
      return data.data.map((d) => d.embedding);
    },
    async chat(system, user) {
      const res = await fetch(`${config.baseUrl}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: config.model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
          temperature: 0.4,
        }),
      });
      if (!res.ok) throw new Error(`chat failed: ${res.status}`);
      const data = (await res.json()) as {
        choices: { message: { content: string } }[];
      };
      return data.choices[0]?.message?.content ?? '';
    },
  };
}