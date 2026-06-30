"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { CreateJobDialog } from "./create-job-dialog";
import { JobStatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/dashboard/skeletons";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useJobs } from "@/lib/hooks/use-jobs";
import { employmentLabel, relativeTime } from "@/lib/utils";
import type { Job, JobStatus, Paginated } from "@/lib/types";

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "OPEN", label: "Open" },
  { value: "DRAFT", label: "Draft" },
  { value: "CLOSED", label: "Closed" },
];

export function JobsView({ initial }: { initial: Paginated<Job> }) {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const { data, isLoading, isError, error } = useJobs(
    page,
    status || undefined,
    initial,
  );

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div>
      <PageHeader
        title="Jobs"
        description="Manage open roles and their hiring pipelines."
        action={<CreateJobDialog />}
      />

      <div className="mb-4 flex items-center gap-3">
        <div className="w-44">
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
        {data && (
          <span className="text-sm text-ink-500">
            {data.total} {data.total === 1 ? "job" : "jobs"}
          </span>
        )}
      </div>

      {isLoading && !data ? (
        <TableSkeleton />
      ) : isError ? (
        <EmptyState
          icon={Briefcase}
          title="Could not load jobs"
          description={(error as Error)?.message}
        />
      ) : data && data.items.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={status ? "No jobs match this filter" : "No jobs yet"}
          description={
            status
              ? "Try a different status filter."
              : "Create your first role to start collecting applicants."
          }
        />
      ) : (
        <div className="rounded-xl border border-ink-200 bg-white shadow-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead className="hidden md:table-cell">
                  Department
                </TableHead>
                <TableHead className="hidden lg:table-cell">Location</TableHead>
                <TableHead className="text-right">Applicants</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.items.map((job) => (
                <TableRow
                  key={job.id}
                  data-clickable="true"
                  onClick={() => router.push(`/dashboard/jobs/${job.id}`)}
                >
                  <TableCell>
                    <span className="font-medium text-ink-900">
                      {job.title}
                    </span>
                    <span className="block text-xs text-ink-400">
                      {employmentLabel(job.employmentType)}
                    </span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {job.department}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {job.location}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {job.applicationCount}
                  </TableCell>
                  <TableCell>
                    <JobStatusBadge status={job.status as JobStatus} />
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-ink-500 sm:table-cell">
                    {relativeTime(job.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {data && totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm text-ink-500">
            Page {data.page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
