"use client";

import { AlertTriangle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorView({
  title = "Something went wrong",
  error,
  reset,
}: {
  title?: string;
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-red-200 bg-red-50/60 px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-red-600 shadow-card">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <div className="space-y-1">
        <p className="text-base font-semibold text-ink-900">{title}</p>
        <p className="mx-auto max-w-md text-sm text-ink-600">
          {error.message || "Please try again in a moment."}
        </p>
      </div>
      <Button variant="secondary" size="sm" onClick={reset}>
        <RotateCw className="h-4 w-4" />
        Try again
      </Button>
    </div>
  );
}
