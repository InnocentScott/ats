import type { Metadata } from "next";
import { getCandidates } from "@/lib/server-api";
import { CandidatesView } from "./candidates-view";

export const metadata: Metadata = { title: "Candidates" };

export default async function CandidatesPage() {
  const initial = await getCandidates({ page: 1, limit: 20 });
  return <CandidatesView initial={initial} />;
}
