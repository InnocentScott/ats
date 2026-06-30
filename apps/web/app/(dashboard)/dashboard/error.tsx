"use client";

import { ErrorView } from "@/components/dashboard/error-view";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorView
      title="Could not load your dashboard"
      error={error}
      reset={reset}
    />
  );
}
