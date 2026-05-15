"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useMemo, useState } from "react";
import type { Deal } from "../types";
import { dealStatuses } from "../constants";
import { pipelineValue, formatCurrency } from "../utils";
import { useDealsStore } from "../store";
import { DealColumn } from "./DealColumn";

const DealModal = dynamic(() => import("./DealModal"), {
  ssr: false,
  loading: () => <div className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm" />
});

export function DealsBoard({ initialDeals }: { initialDeals: Deal[] }) {
  const deals = useDealsStore((state) => state.deals);
  const filter = useDealsStore((state) => state.filter);
  const error = useDealsStore((state) => state.error);
  const setInitialDeals = useDealsStore((state) => state.setInitialDeals);
  const setFilter = useDealsStore((state) => state.setFilter);
  const [modalDeal, setModalDeal] = useState<Deal | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    setInitialDeals(initialDeals);
  }, [initialDeals, setInitialDeals]);

  const filteredDeals = useMemo(() => {
    const query = filter.toLowerCase().trim();
    return deals.filter((deal) => {
      if (deal.archived || deal.lost) return false;
      if (!query) return true;
      return [deal.title, deal.company, deal.contactName, deal.contactEmail, deal.notes]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [deals, filter]);

  const value = useMemo(() => pipelineValue(filteredDeals), [filteredDeals]);

  const grouped = useMemo(() => {
    return dealStatuses.reduce<Record<string, Deal[]>>((acc, status) => {
      acc[status] = filteredDeals.filter((deal) => {
        if (status === "paid") return deal.status === "paid" || Boolean(deal.won);
        return deal.status === status && !deal.won;
      });
      return acc;
    }, {});
  }, [filteredDeals]);

  return (
    <section>
      <div className="mb-6 rounded-3xl border border-white/10 bg-white/[0.05] p-5 shadow-glow backdrop-blur-xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-pbos-indigo">Deal Pipeline</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Creator revenue pipeline</h1>
            <p className="mt-2 text-sm text-slate-400">Pipeline value excludes lost and archived deals.</p>
          </div>
          <div className="text-left lg:text-right">
            <p className="text-sm text-slate-400">Pipeline value</p>
            <p className="text-3xl font-semibold text-emerald-200">{formatCurrency(value)}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Filter by title, company, contact, notes…"
            className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-pbos-indigo"
          />
          <button className="rounded-2xl bg-pbos-indigo px-5 py-3 font-semibold text-white hover:bg-indigo-500" onClick={() => setIsCreating(true)}>
            New deal
          </button>
        </div>
      </div>

      {error && <p className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      <div className="grid gap-4 overflow-x-auto pb-4 xl:grid-cols-4">
        {dealStatuses.map((status) => (
          <DealColumn key={status} status={status} deals={grouped[status] ?? []} onEdit={setModalDeal} />
        ))}
      </div>

      {(modalDeal || isCreating) && (
        <Suspense fallback={null}>
          <DealModal deal={modalDeal} onClose={() => { setModalDeal(null); setIsCreating(false); }} />
        </Suspense>
      )}
    </section>
  );
}
