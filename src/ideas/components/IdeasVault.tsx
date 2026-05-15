"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useMemo, useState } from "react";
import type { Idea } from "../types";
import { ideaStatuses, statusLabels } from "../constants";
import { useIdeasStore } from "../store";
import { IdeaCard } from "./IdeaCard";

const IdeaModal = dynamic(() => import("./IdeaModal"), { ssr: false });

export function IdeasVault({ initialIdeas }: { initialIdeas: Idea[] }) {
  const ideas = useIdeasStore((s) => s.ideas);
  const filter = useIdeasStore((s) => s.filter);
  const statusFilter = useIdeasStore((s) => s.statusFilter);
  const error = useIdeasStore((s) => s.error);
  const setInitialIdeas = useIdeasStore((s) => s.setInitialIdeas);
  const setFilter = useIdeasStore((s) => s.setFilter);
  const setStatusFilter = useIdeasStore((s) => s.setStatusFilter);
  const [modalIdea, setModalIdea] = useState<Idea | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => { setInitialIdeas(initialIdeas); }, [initialIdeas, setInitialIdeas]);

  const filtered = useMemo(() => {
    const q = filter.toLowerCase().trim();
    return ideas.filter((idea) => {
      if (statusFilter !== "all" && idea.status !== statusFilter) return false;
      if (!q) return true;
      return [idea.title, idea.content, idea.tags].filter(Boolean).some((v) => String(v).toLowerCase().includes(q));
    });
  }, [ideas, filter, statusFilter]);

  return (
    <section>
      <div className="mb-6 rounded-3xl border border-white/10 bg-white/[0.05] p-5 shadow-glow backdrop-blur-xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-pbos-indigo">Idea Vault</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Your content ideas</h1>
            <p className="mt-2 text-sm text-slate-400">{ideas.length} idea{ideas.length !== 1 ? "s" : ""} total</p>
          </div>
          <button
            onClick={() => setIsCreating(true)}
            className="rounded-2xl bg-pbos-indigo px-5 py-3 font-semibold text-white hover:bg-indigo-500 lg:self-start"
          >
            New idea
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search ideas…"
            className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-pbos-indigo"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo"
          >
            <option value="all">All statuses</option>
            {ideaStatuses.map((s) => (
              <option key={s} value={s}>{statusLabels[s]}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-12 text-center text-slate-500">
          {ideas.length === 0 ? "No ideas yet. Create your first one!" : "No ideas match your filters."}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} onEdit={setModalIdea} />
          ))}
        </div>
      )}

      {(isCreating || modalIdea) && (
        <Suspense fallback={null}>
          <IdeaModal idea={modalIdea} onClose={() => { setModalIdea(null); setIsCreating(false); }} />
        </Suspense>
      )}
    </section>
  );
}
