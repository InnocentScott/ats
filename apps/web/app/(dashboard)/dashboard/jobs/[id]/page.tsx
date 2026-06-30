import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Building2 } from "lucide-react";
import { ApiClientError } from "@/lib/api";
import { getJobPipeline, getJobMatches } from "@/lib/server-api";
import { JobStatusBadge } from "@/components/status-badge";
import { employmentLabel } from "@/lib/utils";
import { PipelineBoard } from "./pipeline-board";
import { MatchesPanel } from "./matches-panel";

export const metadata: Metadata = { title: "Pipeline" };

export default async function JobDetailPage({
  params,
}: {
  params: { id: string };
}) {
  let pipeline;
  try {
    pipeline = await getJobPipeline(params.id);
  } catch (err) {
    if (err instanceof ApiClientError && err.status === 404) notFound();
    throw err;
  }

  const matches = await getJobMatches(params.id, 5).catch(() => []);
  const { job } = pipeline;

  return (
    <div>
      <Link
        href="/dashboard/jobs"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-500 transition-colors hover:text-ink-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to jobs
      </Link>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-ink-900">
              {job.title}
            </h1>
            <JobStatusBadge status={job.status} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-500">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-4 w-4" />
              {job.department}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {job.location}
            </span>
            <span>{employmentLabel(job.employmentType)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]">
        <section className="min-w-0">
          <h2 className="mb-3 text-sm font-semibold text-ink-900">Pipeline</h2>
          <PipelineBoard jobId={job.id} initial={pipeline} />
        </section>

        <aside className="xl:sticky xl:top-20 xl:self-start">
          <MatchesPanel jobId={job.id} initial={matches} />
        </aside>
      </div>
    </div>
  );
}
