import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

const POINTS = [
  "Visual pipelines that move candidates forward, not into a black hole.",
  "Semantic candidate matching ranked against every open role.",
  "A careers page your applicants will actually finish.",
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-[100dvh] lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink-950 p-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(60rem 60rem at 15% -10%, rgb(16 185 129 / 0.8), transparent 55%), radial-gradient(40rem 40rem at 110% 110%, rgb(4 120 87 / 0.7), transparent 60%)",
          }}
        />
        <Link href="/" className="relative flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 font-mono text-lg font-bold text-ink-950">
            H
          </span>
          <span className="text-lg font-semibold tracking-tight">Hirelot</span>
        </Link>

        <div className="relative max-w-md">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight">
            Hiring software for teams that move quickly.
          </h1>
          <ul className="mt-8 space-y-4">
            {POINTS.map((point) => (
              <li key={point} className="flex gap-3 text-sm text-ink-100/90">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-ink-300">
          Trusted by recruiting teams across 40+ growing companies.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
