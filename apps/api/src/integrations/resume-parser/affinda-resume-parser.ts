import { Logger } from '@nestjs/common';
import { ParsedResume, ResumeParser } from './resume-parser.interface';

/**
 * Affinda resume parser (RESUME_PARSER=affinda + AFFINDA_API_KEY).
 *
 * This posts raw resume text to Affinda's document API and maps the structured
 * response onto our ParsedResume shape. The mapping targets Affinda's v3 resume
 * schema; adjust field paths to your workspace/document-type as needed.
 */
export class AffindaResumeParser implements ResumeParser {
  private readonly logger = new Logger(AffindaResumeParser.name);

  constructor(private readonly apiKey: string) {}

  async parse(rawText: string): Promise<ParsedResume> {
    const form = new FormData();
    form.append('file', new Blob([rawText], { type: 'text/plain' }), 'resume.txt');
    form.append('wait', 'true');

    const res = await fetch('https://api.affinda.com/v3/documents', {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.apiKey}` },
      body: form,
    });

    if (!res.ok) {
      const body = await res.text();
      this.logger.error(`Affinda parse failed (${res.status}): ${body}`);
      throw new Error('Resume parser request failed');
    }

    const json = (await res.json()) as { data?: AffindaResumeData };
    const data = json.data ?? {};

    return {
      firstName: data.name?.first,
      lastName: data.name?.last,
      email: data.emails?.[0],
      phone: data.phoneNumbers?.[0],
      headline: data.profession ?? data.headline,
      skills: (data.skills ?? []).map((s) => s.name).filter(Boolean),
      text: data.rawText ?? rawText,
    };
  }
}

interface AffindaResumeData {
  name?: { first?: string; last?: string };
  emails?: string[];
  phoneNumbers?: string[];
  profession?: string;
  headline?: string;
  skills?: { name: string }[];
  rawText?: string;
}
