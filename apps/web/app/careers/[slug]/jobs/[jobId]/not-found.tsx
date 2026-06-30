import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-white px-6 text-center">
      <h1 className="text-2xl font-semibold text-ink-900">Role not found</h1>
      <p className="max-w-md text-sm text-ink-500">
        This position may have been filled or closed.
      </p>
      <Link
        href="/"
        className="text-sm font-medium text-brand-700 hover:text-brand-800"
      >
        Back to home
      </Link>
    </div>
  );
}
