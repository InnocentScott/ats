"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useJobMatches } from "@/lib/hooks/use-jobs";
import { Card } from "@/components/ui/card";
import { cn, initials } from "@/lib/utils";
import type { CandidateMatch } from "@/lib/types";

function scorePct(score: number): number {
  return Math.round(score * (score <= 1 ? 100 : 1));
}

export function MatchesPanel({
  jobId,
  initial,
}: {
  jobId: string;
  initial: CandidateMatch[];
}) {
  const { data } = useJobMatches(jobId, initial);
  const matches = data ?? initial;

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2 border-b border-ink-100 px-4 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold text-ink-900">Top matches</p>
          <p className="text-xs text-ink-500">Ranked by semantic fit</p>
        </div>
      </div>

      {matches.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-ink-400">
          No matches yet. Add candidates with parsed resumes to see suggestions.
        </p>
      ) : (
        <ul className="divide-y divide-ink-100">
          {matches.map(({ candidate, score }) => {
            const pct = scorePct(score);
            return (
              <li key={candidate.id}>
                <Link
                  href={`/dashboard/candidates/${candidate.id}`}
                  className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-ink-50"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-100 text-xs font-semibold text-ink-600">
                    {initials(candidate.firstName, candidate.lastName)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-900">
                      {candidate.firstName} {candidate.lastName}
                    </p>
                    {candidate.headline && (
                      <p className="truncate text-xs text-ink-500">
                        {candidate.headline}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={cn(
                        "font-mono text-sm font-semibold tabular-nums",
                        pct >= 75
                          ? "text-brand-700"
                          : pct >= 50
                            ? "text-amber-600"
                            : "text-ink-500",
                      )}
                    >
                      {pct}%
                    </span>
                    <span className="h-1.5 w-12 overflow-hidden rounded-full bg-ink-100">
                      <span
                        className="block h-full rounded-full bg-brand-500"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
