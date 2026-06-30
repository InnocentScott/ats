import type { Metadata } from "next";
import { getJobs } from "@/lib/server-api";
import { JobsView } from "./jobs-view";

export const metadata: Metadata = { title: "Jobs" };

export default async function JobsPage() {
  const initial = await getJobs({ page: 1, limit: 20 });
  return <JobsView initial={initial} />;
}
