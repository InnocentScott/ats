"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { proxyGet, proxyMutate } from "@/lib/client-api";
import type {
  Job,
  JobPipeline,
  Paginated,
  CandidateMatch,
} from "@/lib/types";
import type { CreateJobInput } from "@/lib/schemas";

export const jobKeys = {
  all: ["jobs"] as const,
  list: (page: number, status?: string) =>
    ["jobs", "list", page, status ?? "all"] as const,
  pipeline: (id: string) => ["jobs", id, "pipeline"] as const,
  matches: (id: string) => ["jobs", id, "matches"] as const,
};

export function useJobs(page: number, status?: string, initial?: Paginated<Job>) {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (status) params.set("status", status);
  return useQuery({
    queryKey: jobKeys.list(page, status),
    queryFn: () => proxyGet<Paginated<Job>>(`/jobs?${params.toString()}`),
    initialData: page === 1 && !status ? initial : undefined,
  });
}

export function useCreateJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateJobInput) =>
      proxyMutate<Job>("POST", "/jobs", input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: jobKeys.all });
    },
  });
}

export function useJobPipeline(id: string, initial?: JobPipeline) {
  return useQuery({
    queryKey: jobKeys.pipeline(id),
    queryFn: () => proxyGet<JobPipeline>(`/jobs/${id}/pipeline`),
    initialData: initial,
  });
}

export function useJobMatches(id: string, initial?: CandidateMatch[]) {
  return useQuery({
    queryKey: jobKeys.matches(id),
    queryFn: () => proxyGet<CandidateMatch[]>(`/jobs/${id}/matches?limit=5`),
    initialData: initial,
  });
}
