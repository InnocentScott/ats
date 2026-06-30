import Link from "next/link";
import { Building2 } from "lucide-react";
import { requireSession } from "@/lib/server-api";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { UserMenu } from "@/components/dashboard/user-menu";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, tenant } = await requireSession();

  return (
    <div className="flex min-h-[100dvh] bg-ink-50">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-ink-950 py-5 lg:flex">
        <Link
          href="/dashboard"
          className="mb-6 flex items-center gap-2 px-5 text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 font-mono text-base font-bold text-ink-950">
            H
          </span>
          <span className="text-base font-semibold tracking-tight">
            Hirelot
          </span>
        </Link>
        <SidebarNav />
        <div className="mt-auto px-5">
          <a
            href={`/careers/${tenant.slug}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-lg border border-ink-800 px-3 py-2 text-xs text-ink-300 transition-colors hover:border-ink-700 hover:text-white"
          >
            <Building2 className="h-4 w-4" />
            View careers page
          </a>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2 text-sm">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-100 text-xs font-semibold text-ink-700">
              {tenant.name.charAt(0).toUpperCase()}
            </span>
            <span className="font-semibold text-ink-900">{tenant.name}</span>
          </div>
          <UserMenu user={user} />
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
