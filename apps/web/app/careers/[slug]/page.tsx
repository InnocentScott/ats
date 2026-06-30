import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, MapPin, Search } from "lucide-react";
import { ApiClientError } from "@/lib/api";
import { getCareers } from "@/lib/server-api";
import { employmentLabel } from "@/lib/utils";
import { CareersHeader } from "../_components/careers-header";
import { CareersFooter } from "../_components/careers-footer";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  try {
    const { tenant } = await getCareers(params.slug);
    return {
      title: `Careers at ${tenant.name}`,
      description: `Open roles at ${tenant.name}. Find your next opportunity.`,
    };
  } catch {
    return { title: "Careers" };
  }
}

export default async function CareersPage({
  params,
}: {
  params: { slug: string };
}) {
  let data;
  try {
    data = await getCareers(params.slug);
  } catch (err) {
    if (err instanceof ApiClientError && err.status === 404) notFound();
    throw err;
  }

  const { tenant, jobs } = data;
  const departments = Array.from(
    new Set(jobs.map((j) => j.department).filter(Boolean)),
  );

  return (
    <div className="min-h-[100dvh] bg-white text-ink-900">
      <CareersHeader tenant={tenant} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-ink-100 bg-ink-950 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage:
              "radial-gradient(50rem 40rem at 80% -20%, rgb(16 185 129 / 0.9), transparent 55%), radial-gradient(40rem 40rem at -10% 120%, rgb(4 120 87 / 0.6), transparent 55%)",
          }}
        />
        <div className="relative mx-auto max-w-5xl px-6 pb-20 pt-20 sm:pt-24">
          <p className="text-sm font-medium text-brand-300">
            Careers at {tenant.name}
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            Build something people rely on.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-200">
            We are a small team solving hard problems. Join us and own work that
            ships to real customers from day one.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-ink-100">
              <span className="font-mono font-semibold text-brand-300">
                {jobs.length}
              </span>
              open {jobs.length === 1 ? "role" : "roles"}
            </span>
            {departments.slice(0, 3).map((dept) => (
              <span
                key={dept}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-ink-100"
              >
                {dept}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Open roles</h2>
          {jobs.length > 0 && (
            <span className="text-sm text-ink-500">
              {jobs.length} {jobs.length === 1 ? "position" : "positions"}
            </span>
          )}
        </div>

        {jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-ink-200 bg-ink-50/50 px-6 py-20 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink-400 shadow-card">
              <Search className="h-5 w-5" />
            </span>
            <p className="text-base font-semibold text-ink-800">
              No open roles right now
            </p>
            <p className="max-w-sm text-sm text-ink-500">
              We are not actively hiring at the moment. Check back soon, new
              roles open regularly.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-200">
            {jobs.map((job) => (
              <li key={job.id}>
                <Link
                  href={`/careers/${tenant.slug}/jobs/${job.id}`}
                  className="group flex flex-col gap-3 px-5 py-5 transition-colors hover:bg-ink-50 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-ink-900 group-hover:text-brand-700">
                      {job.title}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-500">
                      <span>{job.department}</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.location}
                      </span>
                      <span>{employmentLabel(job.employmentType)}</span>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-brand-700">
                    View role
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <CareersFooter tenant={tenant} />
    </div>
  );
}
