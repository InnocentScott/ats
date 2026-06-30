"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { CreateCandidateDialog } from "./create-candidate-dialog";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/dashboard/skeletons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCandidates } from "@/lib/hooks/use-candidates";
import { initials, relativeTime } from "@/lib/utils";
import type { Candidate, Paginated } from "@/lib/types";

export function CandidatesView({ initial }: { initial: Paginated<Candidate> }) {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");

  // Debounce search input into the query that drives the request.
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading, isError, error, isFetching } = useCandidates(
    page,
    query,
    initial,
  );

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div>
      <PageHeader
        title="Candidates"
        description="Search and manage your talent pool."
        action={<CreateCandidateDialog />}
      />

      <div className="mb-4 flex items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, email, or skill"
            className="pl-9"
            aria-label="Search candidates"
          />
        </div>
        {isFetching && data && (
          <span className="text-sm text-ink-400">Searching...</span>
        )}
      </div>

      {isLoading && !data ? (
        <TableSkeleton />
      ) : isError ? (
        <EmptyState
          icon={Users}
          title="Could not load candidates"
          description={(error as Error)?.message}
        />
      ) : data && data.items.length === 0 ? (
        <EmptyState
          icon={Users}
          title={query ? "No candidates found" : "No candidates yet"}
          description={
            query
              ? `Nothing matched "${query}". Try another search.`
              : "Add your first candidate to start building a pipeline."
          }
        />
      ) : (
        <div className="rounded-xl border border-ink-200 bg-white shadow-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Headline</TableHead>
                <TableHead className="hidden lg:table-cell">Skills</TableHead>
                <TableHead>Resume</TableHead>
                <TableHead className="hidden sm:table-cell">Added</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.items.map((c) => (
                <TableRow
                  key={c.id}
                  data-clickable="true"
                  onClick={() => router.push(`/dashboard/candidates/${c.id}`)}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-100 text-xs font-semibold text-ink-600">
                        {initials(c.firstName, c.lastName)}
                      </span>
                      <div className="min-w-0">
                        <span className="block truncate font-medium text-ink-900">
                          {c.firstName} {c.lastName}
                        </span>
                        <span className="block truncate text-xs text-ink-400">
                          {c.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden max-w-xs truncate md:table-cell">
                    {c.headline ?? "-"}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {c.skills.slice(0, 3).map((s) => (
                        <Badge key={s} variant="outline">
                          {s}
                        </Badge>
                      ))}
                      {c.skills.length > 3 && (
                        <span className="text-xs text-ink-400">
                          +{c.skills.length - 3}
                        </span>
                      )}
                      {c.skills.length === 0 && (
                        <span className="text-xs text-ink-400">-</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {c.parsedAt ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Parsed
                      </span>
                    ) : (
                      <span className="text-xs text-ink-400">Not added</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-ink-500 sm:table-cell">
                    {relativeTime(c.createdAt)}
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
