"use client";

import { useMemo, useState } from "react";
import type { CalendarIdea } from "../types";
import { useCalendarStore } from "../store";

const ITEM_HEIGHT = 108;
const PANEL_HEIGHT = 560;

export function IdeasSidePanel({ onSchedule }: { onSchedule: (idea: CalendarIdea) => void }) {
  const ideas = useCalendarStore((state) => state.ideas);
  const isOpen = useCalendarStore((state) => state.isSidePanelOpen);
  const toggle = useCalendarStore((state) => state.toggleSidePanel);
  const [scrollTop, setScrollTop] = useState(0);

  const { visible, offsetTop, totalHeight } = useMemo(() => {
    if (ideas.length <= 50) return { visible: ideas, offsetTop: 0, totalHeight: ideas.length * ITEM_HEIGHT };
    const start = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - 2);
    const end = Math.min(ideas.length, start + Math.ceil(PANEL_HEIGHT / ITEM_HEIGHT) + 6);
    return {
      visible: ideas.slice(start, end),
      offsetTop: start * ITEM_HEIGHT,
      totalHeight: ideas.length * ITEM_HEIGHT
    };
  }, [ideas, scrollTop]);

  return (
    <aside
      className={`fixed inset-y-0 right-0 z-30 w-full max-w-sm border-l border-white/10 bg-[#0f1117]/95 p-4 shadow-2xl backdrop-blur-xl transition-transform lg:sticky lg:top-6 lg:z-0 lg:h-[calc(100vh-3rem)] lg:translate-x-0 lg:rounded-3xl lg:border ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-pbos-indigo">Idea Vault</p>
          <h2 className="mt-1 text-lg font-semibold text-white">Schedule ideas</h2>
        </div>
        <button className="rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-300 lg:hidden" onClick={toggle}>
          Close
        </button>
      </div>

      {ideas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm leading-6 text-slate-400">
          No Idea Vault items found for this user. Once Module 2 creates an `ideas` table with `user_id`, they will appear here.
        </div>
      ) : (
        <div
          className="overflow-y-auto pr-2"
          style={{ height: PANEL_HEIGHT }}
          onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        >
          <div style={{ height: ideas.length > 50 ? totalHeight : "auto", position: "relative" }}>
            <div style={{ transform: ideas.length > 50 ? `translateY(${offsetTop}px)` : undefined }} className="space-y-3">
              {visible.map((idea) => (
                <article key={idea.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <h3 className="line-clamp-2 text-sm font-semibold text-white">{idea.title}</h3>
                  {idea.content && <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-400">{idea.content}</p>}
                  <button
                    className="mt-3 rounded-xl bg-pbos-indigo px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                    onClick={() => onSchedule(idea)}
                  >
                    Schedule
                  </button>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
