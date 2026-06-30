import { ParsedResume, ResumeParser } from './resume-parser.interface';

/**
 * Heuristic, dependency-free resume parser (default). Extracts contact details
 * with regexes and detects skills against a known dictionary. Good enough for
 * local development; swap in Affinda (RESUME_PARSER=affinda) for production-grade
 * extraction from PDF/DOCX.
 */
export class MockResumeParser implements ResumeParser {
  // A representative dictionary; extend freely. Matching is case-insensitive and
  // word-boundary aware so "go" doesn't match "google".
  private static readonly SKILL_DICTIONARY = [
    'javascript', 'typescript', 'python', 'java', 'go', 'golang', 'rust', 'c++',
    'c#', 'php', 'ruby', 'kotlin', 'swift', 'scala',
    'react', 'next.js', 'vue', 'angular', 'svelte', 'node.js', 'express',
    'nestjs', 'django', 'flask', 'spring', 'rails', '.net',
    'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'pgvector',
    'kafka', 'rabbitmq', 'graphql', 'rest',
    'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'terraform', 'ci/cd',
    'git', 'linux', 'tailwind', 'prisma', 'bullmq',
    'machine learning', 'deep learning', 'nlp', 'pytorch', 'tensorflow',
    'product management', 'agile', 'scrum', 'leadership', 'communication',
    'recruiting', 'sourcing', 'onboarding',
  ];

  async parse(rawText: string): Promise<ParsedResume> {
    const text = rawText.replace(/\r\n/g, '\n').trim();
    const lines = text
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const email = this.match(text, /[\w.+-]+@[\w-]+\.[\w.-]+/);
    const phone = this.match(
      text,
      /(\+?\d[\d\s().-]{7,}\d)/,
    )?.replace(/\s+/g, ' ');

    // The first line is typically the candidate's name.
    const nameLine = lines[0] ?? '';
    const nameParts = nameLine.split(/\s+/).filter(Boolean);
    const looksLikeName =
      nameParts.length >= 2 && nameParts.length <= 4 && !nameLine.includes('@');

    const headline =
      lines.find((l) => l !== nameLine && l.length <= 80) ?? undefined;

    return {
      firstName: looksLikeName ? nameParts[0] : undefined,
      lastName: looksLikeName ? nameParts[nameParts.length - 1] : undefined,
      email,
      phone,
      headline,
      skills: this.extractSkills(text),
      text,
    };
  }

  private match(text: string, re: RegExp): string | undefined {
    return text.match(re)?.[0];
  }

  private extractSkills(text: string): string[] {
    const haystack = text.toLowerCase();
    const found = new Set<string>();
    for (const skill of MockResumeParser.SKILL_DICTIONARY) {
      const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
      if (re.test(haystack)) {
        found.add(skill);
      }
    }
    return [...found];
  }
}
