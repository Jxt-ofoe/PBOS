import { redirect } from "next/navigation";
import { getCurrentUser } from "@/src/lib/get-current-user";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="min-h-screen px-6 py-10">
      <section className="mx-auto max-w-5xl rounded-3xl border border-white/10 bg-white/[0.06] p-8 shadow-glow backdrop-blur-xl">
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-pbos-indigo">PBOS Dashboard</p>
        <h1 className="mt-4 text-3xl font-semibold text-white">Welcome, {user.name}</h1>
        <p className="mt-3 text-slate-400">This private dashboard is scoped to your user id: {user.id}</p>
      </section>
    </main>
  );
}
