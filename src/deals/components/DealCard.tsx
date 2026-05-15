"use client";

import type { Deal, DealStatus } from "../types";
import { dealStatuses, dealStatusLabels } from "../constants";
import { formatCurrency, isOverdue } from "../utils";
import { useDealsStore } from "../store";

export function DealCard({ deal, onEdit }: { deal: Deal; onEdit: (deal: Deal) => void }) {
  const moveDeal = useDealsStore((state) => state.moveDeal);
  const markWon = useDealsStore((state) => state.markWon);
  const markLost = useDealsStore((state) => state.markLost);
  const deleteDeal = useDealsStore((state) => state.deleteDeal);
  const overdue = isOverdue(deal);

  return (
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/deal-id", deal.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      className={`rounded-2xl border bg-slate-950/45 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${
        overdue ? "border-red-400/60 ring-2 ring-red-500/20" : "border-white/10"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <button type="button" onClick={() => onEdit(deal)} className="min-w-0 text-left">
          <h3 className="line-clamp-2 font-semibold text-white">{deal.title}</h3>
          {deal.company && <p className="mt-1 text-sm text-slate-400">{deal.company}</p>}
        </button>
        {deal.won ? <span title="Won" className="rounded-full bg-amber-400/20 px-2 py-1 text-sm text-amber-200">♛</span> : null}
      </div>

      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="font-semibold text-emerald-200">{formatCurrency(deal.value)}</span>
        {deal.deadline && <span className={overdue ? "text-red-300" : "text-slate-400"}>{deal.deadline}</span>}
      </div>

      <select
        value={deal.status}
        onChange={(event) => moveDeal(deal.id, event.target.value as DealStatus)}
        className="mt-3 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-slate-200 outline-none focus:border-pbos-indigo"
        aria-label="Move deal status"
      >
        {dealStatuses.map((status) => (
          <option key={status} value={status}>{dealStatusLabels[status]}</option>
        ))}
      </select>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <button className="rounded-xl bg-emerald-500/15 px-2 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25" onClick={() => markWon(deal.id)}>Won</button>
        <button className="rounded-xl bg-red-500/15 px-2 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/25" onClick={() => markLost(deal.id)}>Lost</button>
        <button className="rounded-xl bg-white/5 px-2 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10" onClick={() => deleteDeal(deal.id)}>Delete</button>
      </div>
    </article>
  );
}
