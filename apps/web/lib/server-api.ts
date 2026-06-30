import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiFetch, ApiClientError } from "./api";
import { ACCESS_COOKIE } from "./env";
import type {
  AuthSession,
  Candidate,
  CandidateMatch,
  CareersListing,
  Job,
  JobPipeline,
  Paginated,
} from "./types";

function getToken(): string | null {
  return cookies().get(ACCESS_COOKIE)?.value ?? null;
}

/**
 * Authenticated server fetch. On 401 it redirects to /login so expired sessions
 * never render a broken dashboard. Used exclusively by Server Components.
 */
async function authed<T>(
  path: string,
  init?: Parameters<typeof apiFetch>[1],
): Promise<T> {
  const token = getToken();
  if (!token) redirect("/login");
  try {
    return await apiFetch<T>(path, { ...init, token });
  } catch (err) {
    if (err instanceof ApiClientError && err.status === 401) redirect("/login");
    throw err;
  }
}

export async function getSession(): Promise<AuthSession | null> {
  const token = getToken();
  if (!token) return null;
  try {
    return await apiFetch<AuthSession>("/auth/me", { token });
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<AuthSession> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

// Jobs
export function getJobs(params: {
  page?: number;
  limit?: number;
  status?: string;
} = {}): Promise<Paginated<Job>> {
  const q = new URLSearchParams();
  q.set("page", String(params.page ?? 1));
  q.set("limit", String(params.limit ?? 20));
  if (params.status) q.set("status", params.status);
  return authed<Paginated<Job>>(`/jobs?${q.toString()}`);
}

export function getJob(id: string): Promise<Job> {
  return authed<Job>(`/jobs/${id}`);
}

export function getJobPipeline(id: string): Promise<JobPipeline> {
  return authed<JobPipeline>(`/jobs/${id}/pipeline`);
}

export function getJobMatches(
  id: string,
  limit = 5,
): Promise<CandidateMatch[]> {
  return authed<CandidateMatch[]>(`/jobs/${id}/matches?limit=${limit}`);
}

// Candidates
export function getCandidates(params: {
  page?: number;
  limit?: number;
  q?: string;
} = {}): Promise<Paginated<Candidate>> {
  const search = new URLSearchParams();
  search.set("page", String(params.page ?? 1));
  search.set("limit", String(params.limit ?? 20));
  if (params.q) search.set("q", params.q);
  return authed<Paginated<Candidate>>(`/candidates?${search.toString()}`);
}

export function getCandidate(id: string): Promise<Candidate> {
  return authed<Candidate>(`/candidates/${id}`);
}

// Public careers (no auth)
export function getCareers(slug: string): Promise<CareersListing> {
  return apiFetch<CareersListing>(`/careers/${slug}`);
}

export function getCareersJob(slug: string, jobId: string): Promise<Job> {
  return apiFetch<Job>(`/careers/${slug}/jobs/${jobId}`);
}
