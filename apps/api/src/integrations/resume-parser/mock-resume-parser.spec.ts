import { MockResumeParser } from './mock-resume-parser';

describe('MockResumeParser', () => {
  const parser = new MockResumeParser();

  const resume = [
    'Ava Nguyen',
    'Senior Backend Engineer',
    'ava.nguyen@example.com',
    '+1 555 0101',
    '',
    'Eight years building Node.js and TypeScript services with NestJS, Prisma,',
    'PostgreSQL and Redis. Comfortable with Docker and Kubernetes.',
  ].join('\n');

  it('extracts the email address', async () => {
    const parsed = await parser.parse(resume);
    expect(parsed.email).toBe('ava.nguyen@example.com');
  });

  it('extracts the candidate name from the first line', async () => {
    const parsed = await parser.parse(resume);
    expect(parsed.firstName).toBe('Ava');
    expect(parsed.lastName).toBe('Nguyen');
  });

  it('detects known skills (word-boundary aware)', async () => {
    const parsed = await parser.parse(resume);
    expect(parsed.skills).toEqual(
      expect.arrayContaining([
        'node.js',
        'typescript',
        'nestjs',
        'postgresql',
        'docker',
        'kubernetes',
      ]),
    );
    // "go" must not be matched from "Comfortable"/"building".
    expect(parsed.skills).not.toContain('go');
  });

  it('always returns the normalised text', async () => {
    const parsed = await parser.parse(resume);
    expect(parsed.text).toContain('Senior Backend Engineer');
  });
});
