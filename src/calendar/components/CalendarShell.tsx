"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useState } from "react";
import type { CalendarIdea, CalendarPost, CalendarPostInput } from "../types";
import { useCalendarStore } from "../store";
import { CalendarGrid } from "./CalendarGrid";
import { CalendarToolbar } from "./CalendarToolbar";
import { IdeasSidePanel } from "./IdeasSidePanel";

const CalendarPostModal = dynamic(() => import("./CalendarPostModal"), {
  ssr: false,
  loading: () => <div className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm" />
});

export function CalendarShell() {
  const posts = useCalendarStore((state) => state.posts);
  const view = useCalendarStore((state) => state.view);
  const anchorDate = useCalendarStore((state) => state.anchorDate);
  const isLoading = useCalendarStore((state) => state.isLoading);
  const error = useCalendarStore((state) => state.error);
  const fetchVisibleRange = useCalendarStore((state) => state.fetchVisibleRange);

  const [editingPost, setEditingPost] = useState<CalendarPost | null>(null);
  const [draft, setDraft] = useState<Partial<CalendarPostInput> | null>(null);
  const [selectedIdea, setSelectedIdea] = useState<CalendarIdea | null>(null);

  useEffect(() => {
    fetchVisibleRange();
  }, [fetchVisibleRange, view, anchorDate]);

  function closeModal() {
    setEditingPost(null);
    setDraft(null);
    setSelectedIdea(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="min-w-0">
        <CalendarToolbar />

        {error && <p className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
        {isLoading && <p className="mb-4 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-400">Loading calendar…</p>}

        <CalendarGrid
          posts={posts}
          view={view}
          anchorDate={anchorDate}
          onEdit={(post) => setEditingPost(post)}
          onCreate={(date) => setDraft({ scheduledDate: date, platform: "other", status: "draft" })}
        />
      </section>

      <IdeasSidePanel
        onSchedule={(idea) => {
          setSelectedIdea(idea);
          setDraft({
            ideaId: idea.id,
            title: idea.title,
            content: idea.content ?? "",
            scheduledDate: anchorDate,
            platform: "other",
            status: "draft"
          });
        }}
      />

      {(editingPost || draft) && (
        <Suspense fallback={null}>
          <CalendarPostModal post={editingPost} draft={draft} idea={selectedIdea} onClose={closeModal} />
        </Suspense>
      )}
    </div>
  );
}
