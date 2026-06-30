export const RESUME_PARSER = Symbol('RESUME_PARSER');

export interface ParsedResume {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  headline?: string;
  skills: string[];
  /** Normalised plain-text resume used for embedding. */
  text: string;
}

export interface ResumeParser {
  parse(rawText: string): Promise<ParsedResume>;
}
