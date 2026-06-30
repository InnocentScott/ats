import { Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-white px-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink-100 text-ink-400">
        <Search className="h-5 w-5" />
      </span>
      <h1 className="text-2xl font-semibold text-ink-900">
        Careers page not found
      </h1>
      <p className="max-w-md text-sm text-ink-500">
        We could not find a company at this address. Double-check the link and
        try again.
      </p>
    </div>
  );
}
