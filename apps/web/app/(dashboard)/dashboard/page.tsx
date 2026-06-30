import Link from "next/link";
import { Briefcase, Users, GitPullRequestArrow, ArrowRight } from "lucide-react";
import { getCandidates, getJobs } from "@/lib/server-api";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/stat-card";
import { JobStatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { employmentLabel, relativeTime } from "@/lib/utils";

export default async function DashboardPage() {
  const [openJobs, allJobs, candidates] = await Promise.all([
    getJobs({ status: "OPEN", limit: 50 }),
    getJobs({ limit: 5 }),
    getCandidates({ limit: 1 }),
  ]);

  const activeApplications = openJobs.items.reduce(
    (sum, job) => sum + (job.applicationCount ?? 0),
    0,
  );

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="A snapshot of your hiring pipeline."
        action={
          <Link href="/dashboard/jobs">
            <Button>Manage jobs</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Open jobs"
          value={openJobs.total}
          icon={Briefcase}
          hint="Currently accepting applicants"
        />
        <StatCard
          label="Total candidates"
          value={candidates.total}
          icon={Users}
          hint="In your talent pool"
        />
        <StatCard
          label="Active applications"
          value={activeApplications}
          icon={GitPullRequestArrow}
          hint="Across open roles"
        />
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink-900">Recent jobs</h2>
        <Link
          href="/dashboard/jobs"
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-3">
        {allJobs.items.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No jobs yet"
            description="Create your first role to start collecting applicants."
            action={
              <Link href="/dashboard/jobs">
                <Button size="sm">Create a job</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {allJobs.items.map((job) => (
              <Link key={job.id} href={`/dashboard/jobs/${job.id}`}>
                <Card className="h-full p-4 transition-shadow hover:shadow-elevated">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink-900">
                        {job.title}
                      </p>
                      <p className="mt-0.5 truncate text-sm text-ink-500">
                        {job.department} · {employmentLabel(job.employmentType)}{" "}
                        · {job.location}
                      </p>
                    </div>
                    <JobStatusBadge status={job.status} />
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-ink-400">
                    <span>
                      {job.applicationCount}{" "}
                      {job.applicationCount === 1
                        ? "applicant"
                        : "applicants"}
                    </span>
                    <span>Created {relativeTime(job.createdAt)}</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
