"use client";

import { ArrowUpDown, Download, Edit3, Trash2 } from "lucide-react";
import type { IncomeEntry } from "../types";
import { formatCurrency } from "../utils";
import { useIncomeStore } from "../store";

export function IncomeTable({ entries, onEdit }: { entries: IncomeEntry[]; onEdit: (entry: IncomeEntry) => void }) {
  const sortField = useIncomeStore((state) => state.sortField);
  const sortDirection = useIncomeStore((state) => state.sortDirection);
  const setSort = useIncomeStore((state) => state.setSort);
  const deleteEntry = useIncomeStore((state) => state.deleteEntry);

  function exportCsv() {
    window.location.href = "/api/income/export";
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Income log</h2>
          <p className="text-sm text-slate-400">Sortable by date or amount. Export includes all current-user rows.</p>
        </div>
        <button onClick={exportCsv} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10">
          <Download size={17} /> Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left text-sm">
          <thead>
            <tr className="text-slate-400">
              <th className="px-4 py-3">
                <button className="inline-flex items-center gap-2 hover:text-white" onClick={() => setSort("date")}>Date <ArrowUpDown size={14} /></button>
              </th>
              <th className="px-4 py-3">
                <button className="inline-flex items-center gap-2 hover:text-white" onClick={() => setSort("amount")}>Amount <ArrowUpDown size={14} /></button>
              </th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, index) => (
              <tr key={entry.id} className={index % 2 === 0 ? "bg-slate-950/30" : "bg-white/[0.03]"}>
                <td className="rounded-l-2xl px-4 py-3 text-slate-200">{entry.date}</td>
                <td className="px-4 py-3 font-semibold text-emerald-200">{formatCurrency(entry.amount)}</td>
                <td className="px-4 py-3 text-slate-200">{entry.sourceType}</td>
                <td className="max-w-xs truncate px-4 py-3 text-slate-400">{entry.notes || "—"}</td>
                <td className="rounded-r-2xl px-4 py-3 text-right">
                  <button onClick={() => onEdit(entry)} className="mr-2 rounded-xl p-2 text-slate-300 hover:bg-white/10 hover:text-white" aria-label="Edit entry"><Edit3 size={16} /></button>
                  <button onClick={() => deleteEntry(entry.id)} className="rounded-xl p-2 text-red-300 hover:bg-red-500/10" aria-label="Delete entry"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {entries.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-400">No income logged yet.</div>}
      </div>
      <p className="mt-3 text-xs text-slate-500">Sorted by {sortField} {sortDirection}.</p>
    </section>
  );
}
