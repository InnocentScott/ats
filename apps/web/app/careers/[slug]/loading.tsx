export default function Loading() {
  return (
    <div className="min-h-[100dvh] bg-white">
      <div className="h-16 border-b border-ink-100" />
      <div className="bg-ink-950 px-6 pb-20 pt-20">
        <div className="mx-auto max-w-5xl">
          <div className="h-4 w-32 animate-pulse rounded bg-white/10" />
          <div className="mt-4 h-12 w-2/3 animate-pulse rounded bg-white/10" />
          <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-white/10" />
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-6 py-16">
        <div className="h-8 w-40 animate-pulse rounded bg-ink-200" />
        <div className="mt-8 space-y-px overflow-hidden rounded-2xl border border-ink-200">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse bg-ink-100/70" />
          ))}
        </div>
      </div>
    </div>
  );
}
