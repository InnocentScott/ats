"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-white px-6 text-center">
      <h1 className="text-2xl font-semibold text-ink-900">
        Something went wrong
      </h1>
      <p className="max-w-md text-sm text-ink-500">
        {error.message || "We could not load this careers page right now."}
      </p>
      <Button variant="secondary" onClick={reset}>
        <RotateCw className="h-4 w-4" />
        Try again
      </Button>
    </div>
  );
}
