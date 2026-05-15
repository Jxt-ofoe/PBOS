"use client";

import { ArrowUpDown, Edit3, Trash2 } from "lucide-react";
import type { AnalyticsEntry, AnalyticsSortField } from "../types";
import { formatNumber } from "../utils";
import { useAnalyticsStore } from "../store";

const sortable: { field: AnalyticsSortField; label: string }[] = [
  { field: "weekOf", label: "Week" },
  { field: "platform", label: "Platform" },
  { field: "followers", label: "Followers" },
  { field: "views", label: "Views" },
  { field: "engagementRate", label: "Engagement" }
];

export function AnalyticsTable({ entries, onEdit }: { entries: AnalyticsEntry[]; onEdit: (entry: AnalyticsEntry) => void }) {
  const sortField = useAnalyticsStore((state) => state.sortField);
  const sortDirection = useAnalyticsStore((state) => state.sortDirection);
  const setSort = useAnalyticsStore((state) => state.setSort);
  const deleteEntry = useAnalyticsStore((state) => state.deleteEntry);

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-white">Historical entries</h2>
        <p className="text-sm text-slate-400">Edit or delete weekly platform stats. Sorted by {sortField} {sortDirection}.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border-separate border-spacing-0 text-left text-sm">
          <thead>
            <tr className="text-slate-400">
              {sortable.map((item) => (
                <th key={item.field} className="px-4 py-3">
                  <button className="inline-flex items-center gap-2 hover:text-white" onClick={() => setSort(item.field)}>
                    {item.label} <ArrowUpDown size={14} />
                  </button>
                </th>
              ))}
              <th className="px-4 py-3">Top post</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, index) => (
              <tr key={entry.id} className={index % 2 === 0 ? "bg-slate-950/30" : "bg-white/[0.03]"}>
                <td className="rounded-l-2xl px-4 py-3 text-slate-200">{entry.weekOf}</td>
                <td className="px-4 py-3 font-semibold text-white">{entry.platform}</td>
                <td className="px-4 py-3 text-slate-200">{formatNumber(entry.followers)}</td>
                <td className="px-4 py-3 text-slate-200">{formatNumber(entry.views)}</td>
                <td className="px-4 py-3 text-emerald-200">{entry.engagementRate.toFixed(2)}%</td>
                <td className="max-w-xs truncate px-4 py-3 text-slate-400">{entry.topPost || "—"}</td>
                <td className="max-w-xs truncate px-4 py-3 text-slate-400">{entry.notes || "—"}</td>
                <td className="rounded-r-2xl px-4 py-3 text-right">
                  <button onClick={() => onEdit(entry)} className="mr-2 rounded-xl p-2 text-slate-300 hover:bg-white/10 hover:text-white" aria-label="Edit analytics entry"><Edit3 size={16} /></button>
                  <button onClick={() => deleteEntry(entry.id)} className="rounded-xl p-2 text-red-300 hover:bg-red-500/10" aria-label="Delete analytics entry"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {entries.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-400">No analytics entries yet.</div>}
      </div>
    </section>
  );
}
