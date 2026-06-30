import Link from "next/link";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";

export default function NotFound() {
  return (
    <EmptyState
      icon={Users}
      title="Candidate not found"
      description="This profile may have been removed from your talent pool."
      action={
        <Link href="/dashboard/candidates">
          <Button size="sm" variant="secondary">
            Back to candidates
          </Button>
        </Link>
      }
    />
  );
}
