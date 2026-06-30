import { Logger } from '@nestjs/common';
import { EmbeddingProvider } from './embedding-provider.interface';

/**
 * OpenAI embeddings (text-embedding-3-small, truncated/padded to `dimensions`).
 * Activated with EMBEDDING_PROVIDER=openai + OPENAI_API_KEY. Uses the built-in
 * fetch (Node 18+) — no SDK dependency.
 */
export class OpenAiEmbeddingProvider implements EmbeddingProvider {
  private readonly logger = new Logger(OpenAiEmbeddingProvider.name);

  constructor(
    public readonly dimensions: number,
    private readonly apiKey: string,
    private readonly model = 'text-embedding-3-small',
  ) {}

  async embed(text: string): Promise<number[]> {
    const res = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        input: text.slice(0, 8000),
        dimensions: this.dimensions,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      this.logger.error(`OpenAI embeddings failed (${res.status}): ${body}`);
      throw new Error('Embedding provider request failed');
    }

    const json = (await res.json()) as {
      data: { embedding: number[] }[];
    };
    return json.data[0].embedding;
  }
}
