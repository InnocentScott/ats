// Shared domain types matching the backend REST contract.

export type Role = "OWNER" | "RECRUITER" | "HIRING_MANAGER";
export type JobStatus = "DRAFT" | "OPEN" | "CLOSED";
export type EmploymentType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERNSHIP"
  | "TEMPORARY";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
}

export interface AuthSession {
  user: User;
  tenant: Tenant;
}

export interface PipelineStage {
  id: string;
  name: string;
  order: number;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  location: string;
  employmentType: EmploymentType;
  department: string;
  status: JobStatus;
  stages: PipelineStage[];
  applicationCount: number;
  createdAt: string;
}

export interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  headline: string | null;
  skills: string[];
  resumeText: string | null;
  parsedAt: string | null;
  createdAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  candidateId: string;
  candidate: Candidate;
  stageId: string;
  fitScore: number | null;
  createdAt: string;
}

export interface PipelineStageWithApplications extends PipelineStage {
  applications: Application[];
}

export interface JobPipeline {
  job: Job;
  stages: PipelineStageWithApplications[];
}

export interface CandidateMatch {
  candidate: Candidate;
  score: number;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}

// Public careers
export interface CareersTenant {
  name: string;
  slug: string;
}

export interface CareersListing {
  tenant: CareersTenant;
  jobs: Job[];
}

// Auth payloads
export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: User;
  tenant: Tenant;
}

export interface ApiError {
  error: string;
}
