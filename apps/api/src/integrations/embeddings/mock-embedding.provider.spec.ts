import { MockEmbeddingProvider } from './mock-embedding.provider';

const cosine = (a: number[], b: number[]): number =>
  a.reduce((sum, v, i) => sum + v * b[i], 0);

describe('MockEmbeddingProvider', () => {
  const provider = new MockEmbeddingProvider(384);

  it('produces a vector of the configured dimension', async () => {
    const v = await provider.embed('typescript node postgres');
    expect(v).toHaveLength(384);
  });

  it('is deterministic for the same input', async () => {
    const a = await provider.embed('react next.js tailwind');
    const b = await provider.embed('react next.js tailwind');
    expect(a).toEqual(b);
  });

  it('returns L2-normalised vectors (unit length)', async () => {
    const v = await provider.embed('node typescript prisma postgres redis');
    const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
    expect(norm).toBeCloseTo(1, 5);
  });

  it('scores related text higher than unrelated text', async () => {
    const job = await provider.embed(
      'senior backend engineer node typescript postgresql redis nestjs',
    );
    const strong = await provider.embed(
      'backend engineer experienced with node typescript postgresql and nestjs',
    );
    const weak = await provider.embed(
      'graphic designer skilled in illustrator and photoshop branding',
    );
    expect(cosine(job, strong)).toBeGreaterThan(cosine(job, weak));
  });

  it('handles empty input without throwing', async () => {
    const v = await provider.embed('');
    expect(v).toHaveLength(384);
    expect(v.every((x) => x === 0)).toBe(true);
  });
});
