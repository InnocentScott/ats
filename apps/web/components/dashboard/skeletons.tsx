export function Shimmer({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-ink-200/70 ${className}`}
      aria-hidden
    />
  );
}

export function StatGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="rounded-xl border border-ink-200 bg-white p-5 shadow-card"
        >
          <Shimmer className="h-4 w-24" />
          <Shimmer className="mt-4 h-8 w-16" />
          <Shimmer className="mt-2 h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
      <div className="border-b border-ink-200 bg-ink-50/60 px-4 py-3">
        <Shimmer className="h-4 w-40" />
      </div>
      <div className="divide-y divide-ink-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3.5">
            <Shimmer className="h-9 w-9 rounded-full" />
            <Shimmer className="h-4 flex-1" />
            <Shimmer className="hidden h-4 w-24 sm:block" />
            <Shimmer className="h-5 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
