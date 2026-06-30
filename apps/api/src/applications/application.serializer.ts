import { Application, Candidate } from '@prisma/client';
import { CandidateDto, mapCandidate } from '../candidates/candidate.serializer';

export interface ApplicationDto {
  id: string;
  jobId: string;
  candidateId: string;
  candidate: CandidateDto | null;
  stageId: string;
  fitScore: number | null;
  createdAt: string;
}

export function mapApplication(
  a: Application & { candidate?: Candidate },
): ApplicationDto {
  return {
    id: a.id,
    jobId: a.jobId,
    candidateId: a.candidateId,
    candidate: a.candidate ? mapCandidate(a.candidate) : null,
    stageId: a.stageId,
    fitScore: a.fitScore,
    createdAt: a.createdAt.toISOString(),
  };
}
