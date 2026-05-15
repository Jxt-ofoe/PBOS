import Link from "next/link";

export default function AuthErrorPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <section className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.06] p-8 text-center shadow-glow backdrop-blur-xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.35em] text-pbos-indigo">PBOS</p>
        <h1 className="text-3xl font-semibold text-white">Could not sign you in</h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Something went wrong while checking your credentials. Please try again.
        </p>
        <Link
          href="/login"
          className="mt-8 inline-flex rounded-2xl bg-pbos-indigo px-5 py-3 font-semibold text-white shadow-lg shadow-pbos-indigo/25 transition hover:bg-indigo-500"
        >
          Back to login
        </Link>
      </section>
    </main>
  );
}
