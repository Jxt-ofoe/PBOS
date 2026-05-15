"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useMemo, useState } from "react";
import type { AnalyticsEntry } from "../types";
import { useAnalyticsStore } from "../store";
import { AnalyticsForm } from "./AnalyticsForm";
import { AnalyticsTable } from "./AnalyticsTable";
import { PlatformCards } from "./PlatformCards";

const AnalyticsCharts = dynamic(() => import("./AnalyticsCharts").then((module) => module.AnalyticsCharts), {
  ssr: false,
  loading: () => <div className="h-80 rounded-3xl border border-white/10 bg-white/[0.04] p-5 text-slate-400">Loading analytics charts…</div>
});

export function AnalyticsHub({ initialEntries }: { initialEntries: AnalyticsEntry[] }) {
  const entries = useAnalyticsStore((state) => state.entries);
  const error = useAnalyticsStore((state) => state.error);
  const sortField = useAnalyticsStore((state) => state.sortField);
  const sortDirection = useAnalyticsStore((state) => state.sortDirection);
  const setInitialEntries = useAnalyticsStore((state) => state.setInitialEntries);
  const [editingEntry, setEditingEntry] = useState<AnalyticsEntry | null>(null);

  useEffect(() => {
    setInitialEntries(initialEntries);
  }, [initialEntries, setInitialEntries]);

  const sortedEntries = useMemo(() => {
    return [...entries].sort((a, b) => {
      let comparison = 0;
      if (sortField === "platform") comparison = a.platform.localeCompare(b.platform);
      else if (sortField === "weekOf") comparison = a.weekOf.localeCompare(b.weekOf);
      else comparison = Number(a[sortField]) - Number(b[sortField]);
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [entries, sortField, sortDirection]);

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-glow backdrop-blur-xl">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-pbos-indigo">Analytics Hub</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">Cross-platform performance tracker</h1>
        <p className="mt-2 text-sm text-slate-400">Track weekly audience growth, engagement, and top-performing channels.</p>
      </div>

      {error && <p className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      <PlatformCards entries={entries} />
      <AnalyticsForm editingEntry={editingEntry} onDone={() => setEditingEntry(null)} />
      <Suspense fallback={null}>
        <AnalyticsCharts entries={entries} />
      </Suspense>
      <AnalyticsTable entries={sortedEntries} onEdit={setEditingEntry} />
    </section>
  );
}
