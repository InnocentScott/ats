"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { proxyGet, proxyMutate } from "@/lib/client-api";
import type { Candidate, Paginated } from "@/lib/types";

export const candidateKeys = {
  all: ["candidates"] as const,
  list: (page: number, q: string) => ["candidates", "list", page, q] as const,
  detail: (id: string) => ["candidates", id] as const,
};

export function useCandidates(
  page: number,
  q: string,
  initial?: Paginated<Candidate>,
) {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (q) params.set("q", q);
  return useQuery({
    queryKey: candidateKeys.list(page, q),
    queryFn: () =>
      proxyGet<Paginated<Candidate>>(`/candidates?${params.toString()}`),
    initialData: page === 1 && !q ? initial : undefined,
  });
}

export interface CreateCandidatePayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  headline?: string;
  skills: string[];
}

export function useCreateCandidate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCandidatePayload) =>
      proxyMutate<Candidate>("POST", "/candidates", input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: candidateKeys.all });
    },
  });
}

export function useSubmitResume(candidateId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (resumeText: string) =>
      proxyMutate<Candidate>("POST", `/candidates/${candidateId}/resume`, {
        resumeText,
      }),
    onSuccess: (updated) => {
      qc.setQueryData(candidateKeys.detail(candidateId), updated);
      qc.invalidateQueries({ queryKey: candidateKeys.detail(candidateId) });
    },
  });
}
