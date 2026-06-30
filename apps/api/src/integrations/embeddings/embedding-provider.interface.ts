export const EMBEDDING_PROVIDER = Symbol('EMBEDDING_PROVIDER');

export interface EmbeddingProvider {
  /** Number of dimensions in the produced vectors. Must match schema vector(N). */
  readonly dimensions: number;
  /** Returns an L2-normalised embedding for the given text. */
  embed(text: string): Promise<number[]>;
}

/** Formats a numeric vector as a pgvector literal: `[0.1,0.2,...]`. */
export function toVectorLiteral(vector: number[]): string {
  return `[${vector.join(',')}]`;
}
