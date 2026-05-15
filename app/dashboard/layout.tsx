import Link from "next/link";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen px-4 py-6 lg:px-6">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="rounded-3xl border border-white/10 bg-white/[0.05] p-4 shadow-glow backdrop-blur-xl lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
          <Link href="/dashboard" className="block rounded-2xl px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-pbos-indigo">PBOS</p>
            <p className="mt-2 text-lg font-semibold text-white">Dashboard</p>
          </Link>

          <nav className="mt-6 space-y-2">
            <Link className="block rounded-2xl px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white" href="/dashboard/ideas">
              Idea Vault
            </Link>
            <Link className="block rounded-2xl px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white" href="/dashboard/calendar">
              Content Calendar
            </Link>
            <Link className="block rounded-2xl px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white" href="/dashboard/deals">
              Deal Pipeline
            </Link>
            <Link className="block rounded-2xl px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white" href="/dashboard/income">
              Income Dashboard
            </Link>
            <Link className="block rounded-2xl px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white" href="/dashboard/analytics">
              Analytics Hub
            </Link>
          </nav>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
