import type { CareersTenant } from "@/lib/types";

export function CareersFooter({ tenant }: { tenant: CareersTenant }) {
  return (
    <footer className="border-t border-ink-100 bg-ink-50/60">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-ink-500 sm:flex-row">
        <span>
          &copy; {new Date().getFullYear()} {tenant.name}. All rights reserved.
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs text-ink-400">
          Powered by
          <span className="font-medium text-ink-600">Hirelot</span>
        </span>
      </div>
    </footer>
  );
}
