import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Building2, Briefcase } from "lucide-react";
import { ApiClientError } from "@/lib/api";
import { getCareers, getCareersJob } from "@/lib/server-api";
import { employmentLabel } from "@/lib/utils";
import { CareersHeader } from "../../../_components/careers-header";
import { CareersFooter } from "../../../_components/careers-footer";
import { ApplyForm } from "./apply-form";

export async function generateMetadata({
  params,
}: {
  params: { slug: string; jobId: string };
}): Promise<Metadata> {
  try {
    const job = await getCareersJob(params.slug, params.jobId);
    return {
      title: job.title,
      description: `Apply for ${job.title}. ${job.location}.`,
    };
  } catch {
    return { title: "Role" };
  }
}

export default async function CareersJobPage({
  params,
}: {
  params: { slug: string; jobId: string };
}) {
  let job;
  let tenant;
  try {
    const [jobResult, listing] = await Promise.all([
      getCareersJob(params.slug, params.jobId),
      getCareers(params.slug),
    ]);
    job = jobResult;
    tenant = listing.tenant;
  } catch (err) {
    if (err instanceof ApiClientError && err.status === 404) notFound();
    throw err;
  }

  return (
    <div className="min-h-[100dvh] bg-white text-ink-900">
      <CareersHeader tenant={tenant} />

      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link
          href={`/careers/${tenant.slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-ink-500 transition-colors hover:text-ink-800"
        >
          <ArrowLeft className="h-4 w-4" />
          All roles
        </Link>

        <div className="mt-6">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {job.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-600">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-ink-400" />
              {job.department}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-ink-400" />
              {job.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Briefcase className="h-4 w-4 text-ink-400" />
              {employmentLabel(job.employmentType)}
            </span>
          </div>
        </div>

        <div className="mt-8 whitespace-pre-wrap text-base leading-relaxed text-ink-700">
          {job.description}
        </div>

        <div className="mt-12 border-t border-ink-100 pt-10">
          <h2 className="text-2xl font-semibold tracking-tight">
            Apply for this role
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            Tell us about yourself. It takes a couple of minutes.
          </p>
          <div className="mt-6">
            <ApplyForm slug={tenant.slug} jobId={job.id} jobTitle={job.title} />
          </div>
        </div>
      </div>

      <CareersFooter tenant={tenant} />
    </div>
  );
}
