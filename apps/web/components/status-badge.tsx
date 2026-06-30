import { Badge } from "@/components/ui/badge";
import type { JobStatus } from "@/lib/types";

const MAP: Record<JobStatus, { variant: "brand" | "neutral" | "warning"; label: string }> = {
  OPEN: { variant: "brand", label: "Open" },
  DRAFT: { variant: "warning", label: "Draft" },
  CLOSED: { variant: "neutral", label: "Closed" },
};

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const { variant, label } = MAP[status] ?? MAP.DRAFT;
  return <Badge variant={variant}>{label}</Badge>;
}
