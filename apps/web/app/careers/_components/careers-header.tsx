import Link from "next/link";
import type { CareersTenant } from "@/lib/types";

export function CareersHeader({ tenant }: { tenant: CareersTenant }) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <Link
          href={`/careers/${tenant.slug}`}
          className="flex items-center gap-2.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-900 font-mono text-sm font-bold text-white">
            {tenant.name.charAt(0).toUpperCase()}
          </span>
          <span className="text-base font-semibold tracking-tight text-ink-900">
            {tenant.name}
          </span>
        </Link>
        <span className="text-sm font-medium text-ink-500">Careers</span>
      </div>
    </header>
  );
}
