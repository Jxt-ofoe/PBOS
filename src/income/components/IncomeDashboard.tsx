"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useMemo, useState } from "react";
import type { IncomeEntry } from "../types";
import { calculateSummary } from "../utils";
import { useIncomeStore } from "../store";
import { IncomeForm } from "./IncomeForm";
import { IncomeTable } from "./IncomeTable";
import { SummaryCards } from "./SummaryCards";

const IncomeCharts = dynamic(() => import("./IncomeCharts").then((module) => module.IncomeCharts), {
  ssr: false,
  loading: () => <div className="h-80 rounded-3xl border border-white/10 bg-white/[0.04] p-5 text-slate-400">Loading charts…</div>
});

export function IncomeDashboard({ initialEntries }: { initialEntries: IncomeEntry[] }) {
  const entries = useIncomeStore((state) => state.entries);
  const error = useIncomeStore((state) => state.error);
  const sortField = useIncomeStore((state) => state.sortField);
  const sortDirection = useIncomeStore((state) => state.sortDirection);
  const setInitialEntries = useIncomeStore((state) => state.setInitialEntries);
  const [editingEntry, setEditingEntry] = useState<IncomeEntry | null>(null);

  useEffect(() => {
    setInitialEntries(initialEntries);
  }, [initialEntries, setInitialEntries]);

  const sortedEntries = useMemo(() => {
    return [...entries].sort((a, b) => {
      const comparison = sortField === "amount" ? Number(a.amount) - Number(b.amount) : a.date.localeCompare(b.date);
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [entries, sortField, sortDirection]);

  const summary = useMemo(() => calculateSummary(entries), [entries]);

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-glow backdrop-blur-xl">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-pbos-indigo">Income Dashboard</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">Revenue tracking hub</h1>
        <p className="mt-2 text-sm text-slate-400">Track creator income, visualize trends, and export your revenue log.</p>
      </div>

      {error && <p className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      <SummaryCards summary={summary} />
      <IncomeForm editingEntry={editingEntry} onDone={() => setEditingEntry(null)} />
      <Suspense fallback={null}>
        <IncomeCharts entries={entries} />
      </Suspense>
      <IncomeTable entries={sortedEntries} onEdit={setEditingEntry} />
    </section>
  );
}
