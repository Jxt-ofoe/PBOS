"use client";

import { useMemo, useState } from "react";
import type { Deal, DealStatus } from "../types";
import { columnStyles, dealStatusLabels } from "../constants";
import { formatCurrency } from "../utils";
import { useDealsStore } from "../store";
import { DealCard } from "./DealCard";

const CARD_HEIGHT = 220;
const COLUMN_HEIGHT = 680;

export function DealColumn({ status, deals, onEdit }: { status: DealStatus; deals: Deal[]; onEdit: (deal: Deal) => void }) {
  const moveDeal = useDealsStore((state) => state.moveDeal);
  const [scrollTop, setScrollTop] = useState(0);
  const total = useMemo(() => deals.reduce((sum, deal) => sum + Number(deal.value || 0), 0), [deals]);

  const { visibleDeals, offsetTop, totalHeight } = useMemo(() => {
    if (deals.length <= 20) return { visibleDeals: deals, offsetTop: 0, totalHeight: deals.length * CARD_HEIGHT };
    const start = Math.max(0, Math.floor(scrollTop / CARD_HEIGHT) - 2);
    const end = Math.min(deals.length, start + Math.ceil(COLUMN_HEIGHT / CARD_HEIGHT) + 6);
    return { visibleDeals: deals.slice(start, end), offsetTop: start * CARD_HEIGHT, totalHeight: deals.length * CARD_HEIGHT };
  }, [deals, scrollTop]);

  return (
    <section
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const id = event.dataTransfer.getData("text/deal-id");
        if (id) moveDeal(id, status);
      }}
      className={`min-w-[18rem] rounded-3xl border p-4 ${columnStyles[status]}`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-white">{dealStatusLabels[status]}</h2>
          <p className="mt-1 text-xs text-slate-400">{deals.length} deals · {formatCurrency(total)}</p>
        </div>
      </div>

      <div className="space-y-3 overflow-y-auto pr-1" style={{ maxHeight: COLUMN_HEIGHT }} onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}>
        <div style={{ height: deals.length > 20 ? totalHeight : "auto", position: "relative" }}>
          <div className="space-y-3" style={{ transform: deals.length > 20 ? `translateY(${offsetTop}px)` : undefined }}>
            {visibleDeals.map((deal) => <DealCard key={deal.id} deal={deal} onEdit={onEdit} />)}
          </div>
        </div>
        {deals.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-slate-400">Drop deals here.</div>}
      </div>
    </section>
  );
}
