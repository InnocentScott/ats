import { EmbeddingProvider } from './embedding-provider.interface';

/**
 * Deterministic, dependency-free embedding provider used by default so the
 * platform runs without any external API key.
 *
 * It builds a bag-of-words vector: each token is hashed into a bucket and its
 * weight accumulated, then the vector is L2-normalised. Cosine similarity of two
 * such vectors reflects shared vocabulary — a serviceable stand-in for true
 * semantic similarity for local development and demos. Swap in OpenAI / a
 * sentence-transformer in production via EMBEDDING_PROVIDER=openai.
 */
export class MockEmbeddingProvider implements EmbeddingProvider {
  constructor(public readonly dimensions: number) {}

  async embed(text: string): Promise<number[]> {
    const vector = new Array<number>(this.dimensions).fill(0);
    const tokens = this.tokenize(text);
    if (tokens.length === 0) {
      return vector;
    }

    for (const token of tokens) {
      const bucket = this.hash(token) % this.dimensions;
      // Sub-linear weighting damps very frequent tokens.
      vector[bucket] += 1;
    }

    // L2 normalise so cosine distance (<=> in pgvector) is well-behaved.
    const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
    if (norm === 0) {
      return vector;
    }
    return vector.map((v) => v / norm);
  }

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9+#.\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1);
  }

  /** FNV-1a 32-bit hash — stable and fast. */
  private hash(token: string): number {
    let h = 0x811c9dc5;
    for (let i = 0; i < token.length; i++) {
      h ^= token.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }
}
