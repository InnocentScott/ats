import Link from "next/link";
import { Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";

export default function NotFound() {
  return (
    <EmptyState
      icon={Briefcase}
      title="Job not found"
      description="This role may have been closed or removed."
      action={
        <Link href="/dashboard/jobs">
          <Button size="sm" variant="secondary">
            Back to jobs
          </Button>
        </Link>
      }
    />
  );
}
