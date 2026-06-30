import { Candidate } from '@prisma/client';

export interface CandidateDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  headline: string | null;
  skills: string[];
  source: string;
  resumeText: string | null;
  parsedAt: string | null;
  createdAt: string;
}

export function mapCandidate(c: Candidate): CandidateDto {
  return {
    id: c.id,
    firstName: c.firstName,
    lastName: c.lastName,
    email: c.email,
    phone: c.phone,
    headline: c.headline,
    skills: c.skills,
    source: c.source,
    resumeText: c.resumeText,
    parsedAt: c.parsedAt ? c.parsedAt.toISOString() : null,
    createdAt: c.createdAt.toISOString(),
  };
}
