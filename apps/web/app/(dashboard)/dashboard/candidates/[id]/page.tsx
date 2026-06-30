import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { ApiClientError } from "@/lib/api";
import { getCandidate } from "@/lib/server-api";
import { initials } from "@/lib/utils";
import { CandidateDetail } from "./candidate-detail";

export const metadata: Metadata = { title: "Candidate" };

export default async function CandidatePage({
  params,
}: {
  params: { id: string };
}) {
  let candidate;
  try {
    candidate = await getCandidate(params.id);
  } catch (err) {
    if (err instanceof ApiClientError && err.status === 404) notFound();
    throw err;
  }

  return (
    <div>
      <Link
        href="/dashboard/candidates"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-500 transition-colors hover:text-ink-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to candidates
      </Link>

      <div className="mb-6 flex items-start gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-700">
          {initials(candidate.firstName, candidate.lastName)}
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-900">
            {candidate.firstName} {candidate.lastName}
          </h1>
          {candidate.headline && (
            <p className="mt-0.5 text-sm text-ink-500">{candidate.headline}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href={`mailto:${candidate.email}`}
              className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-800"
            >
              <Mail className="h-4 w-4" />
              {candidate.email}
            </a>
            {candidate.phone && (
              <a
                href={`tel:${candidate.phone}`}
                className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-800"
              >
                <Phone className="h-4 w-4" />
                {candidate.phone}
              </a>
            )}
          </div>
        </div>
      </div>

      <CandidateDetail initial={candidate} />
    </div>
  );
}
