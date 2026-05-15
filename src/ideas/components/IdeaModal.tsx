"use client";

import { useEffect, useState } from "react";
import type { Idea, IdeaInput, IdeaStatus } from "../types";
import { ideaStatuses, statusLabels } from "../constants";
import { useIdeasStore } from "../store";

export default function IdeaModal({ idea, onClose }: { idea: Idea | null; onClose: () => void }) {
  const createIdea = useIdeasStore((s) => s.createIdea);
  const updateIdea = useIdeasStore((s) => s.updateIdea);
  const [form, setForm] = useState<IdeaInput>({
    title: idea?.title ?? "",
    content: idea?.content ?? "",
    status: idea?.status ?? "raw",
    tags: idea?.tags ?? "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    if (idea) {
      await updateIdea(idea.id, form);
    } else {
      await createIdea(form);
    }
    setSaving(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-glow" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-5 text-lg font-semibold text-white">{idea ? "Edit idea" : "New idea"}</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm text-slate-300">Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-pbos-indigo"
              placeholder="Idea title"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-300">Content / Notes</label>
            <textarea
              rows={4}
              value={form.content ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-pbos-indigo resize-none"
              placeholder="Describe the idea…"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm text-slate-300">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as IdeaStatus }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo"
              >
                {ideaStatuses.map((s) => (
                  <option key={s} value={s}>{statusLabels[s]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-300">Tags</label>
              <input
                value={form.tags ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-pbos-indigo"
                placeholder="youtube, shorts…"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-2xl px-5 py-2.5 text-sm text-slate-400 hover:text-white">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="rounded-2xl bg-pbos-indigo px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60">
              {saving ? "Saving…" : idea ? "Save changes" : "Create idea"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
