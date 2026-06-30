export default function Loading() {
  return (
    <div className="min-h-[100dvh] bg-white">
      <div className="h-16 border-b border-ink-100" />
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="h-4 w-24 animate-pulse rounded bg-ink-200" />
        <div className="mt-6 h-10 w-3/4 animate-pulse rounded bg-ink-200" />
        <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-ink-200" />
        <div className="mt-8 space-y-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-4 w-full animate-pulse rounded bg-ink-100" />
          ))}
        </div>
        <div className="mt-12 h-96 animate-pulse rounded-2xl bg-ink-100" />
      </div>
    </div>
  );
}
