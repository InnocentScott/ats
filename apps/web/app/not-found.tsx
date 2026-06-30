import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-ink-50 px-6 text-center">
      <p className="font-mono text-sm font-semibold text-brand-600">404</p>
      <h1 className="text-2xl font-semibold tracking-tight text-ink-900">
        Page not found
      </h1>
      <p className="max-w-md text-sm text-ink-500">
        The page you are looking for does not exist or has moved.
      </p>
      <Link href="/dashboard">
        <Button variant="secondary">Go to dashboard</Button>
      </Link>
    </div>
  );
}
