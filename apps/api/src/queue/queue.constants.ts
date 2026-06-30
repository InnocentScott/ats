export const ATS_QUEUE = 'ats';

export enum AtsJob {
  ParseResume = 'parse-resume',
  EmbedCandidate = 'embed-candidate',
  EmbedJob = 'embed-job',
}

export interface ParseResumePayload {
  tenantId: string;
  candidateId: string;
}

export interface EmbedCandidatePayload {
  tenantId: string;
  candidateId: string;
}

export interface EmbedJobPayload {
  tenantId: string;
  jobId: string;
}

export type AtsJobPayload =
  | ParseResumePayload
  | EmbedCandidatePayload
  | EmbedJobPayload;
