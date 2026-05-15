"use client";

import { FormEvent, useEffect, useState } from "react";
import type { CalendarIdea, CalendarPlatform, CalendarPost, CalendarPostInput, CalendarStatus } from "../types";
import { platforms, statuses } from "../platforms";
import { useCalendarStore } from "../store";

type Draft = Partial<CalendarPostInput> & { id?: string };

export default function CalendarPostModal({
  post,
  draft,
  idea,
  onClose
}: {
  post: CalendarPost | null;
  draft: Draft | null;
  idea: CalendarIdea | null;
  onClose: () => void;
}) {
  const createPost = useCalendarStore((state) => state.createPost);
  const updatePost = useCalendarStore((state) => state.updatePost);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState<CalendarPostInput>({
    ideaId: null,
    title: "",
    content: "",
    platform: "other",
    status: "draft",
    scheduledDate: "",
    scheduledTime: "",
    notes: ""
  });

  useEffect(() => {
    if (post) {
      setForm({
        ideaId: post.ideaId,
        title: post.title,
        content: post.content ?? "",
        platform: post.platform,
        status: post.status,
        scheduledDate: post.scheduledDate,
        scheduledTime: post.scheduledTime ?? "",
        notes: post.notes ?? ""
      });
      return;
    }

    setForm({
      ideaId: idea?.id ?? draft?.ideaId ?? null,
      title: draft?.title ?? idea?.title ?? "",
      content: draft?.content ?? idea?.content ?? "",
      platform: draft?.platform ?? "other",
      status: draft?.status ?? "draft",
      scheduledDate: draft?.scheduledDate ?? new Date().toISOString().slice(0, 10),
      scheduledTime: draft?.scheduledTime ?? "",
      notes: draft?.notes ?? ""
    });
  }, [post, draft, idea]);

  function setField<K extends keyof CalendarPostInput>(field: K, value: CalendarPostInput[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!form.title.trim()) return setError("Title is required");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.scheduledDate)) return setError("Scheduled date must be YYYY-MM-DD");

    setIsSaving(true);
    const ok = post ? await updatePost(post.id, form) : Boolean(await createPost(form));
    setIsSaving(false);

    if (!ok) {
      setError("Could not save. Check the message above the calendar and try again.");
      return;
    }

    onClose();
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur-sm">
      <section className="w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0f1117] p-6 shadow-glow">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-pbos-indigo">Calendar post</p>
            <h2 className="mt-1 text-xl font-semibold text-white">{post ? "Edit post" : "Schedule post"}</h2>
          </div>
          <button className="rounded-xl border border-white/10 px-3 py-2 text-slate-300 hover:bg-white/10" onClick={onClose}>
            Close
          </button>
        </div>

        <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
          <label className="md:col-span-2">
            <span className="mb-2 block text-sm text-slate-200">Title</span>
            <input className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.title} onChange={(e) => setField("title", e.target.value)} />
          </label>

          <label className="md:col-span-2">
            <span className="mb-2 block text-sm text-slate-200">Content</span>
            <textarea className="min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.content ?? ""} onChange={(e) => setField("content", e.target.value)} />
          </label>

          <label>
            <span className="mb-2 block text-sm text-slate-200">Platform</span>
            <select className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.platform} onChange={(e) => setField("platform", e.target.value as CalendarPlatform)}>
              {platforms.map((platform) => <option key={platform} value={platform}>{platform}</option>)}
            </select>
          </label>

          <label>
            <span className="mb-2 block text-sm text-slate-200">Status</span>
            <select className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.status} onChange={(e) => setField("status", e.target.value as CalendarStatus)}>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>

          <label>
            <span className="mb-2 block text-sm text-slate-200">Date</span>
            <input type="date" className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.scheduledDate} onChange={(e) => setField("scheduledDate", e.target.value)} />
          </label>

          <label>
            <span className="mb-2 block text-sm text-slate-200">Time</span>
            <input type="time" className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.scheduledTime ?? ""} onChange={(e) => setField("scheduledTime", e.target.value)} />
          </label>

          <label className="md:col-span-2">
            <span className="mb-2 block text-sm text-slate-200">Notes</span>
            <textarea className="min-h-20 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.notes ?? ""} onChange={(e) => setField("notes", e.target.value)} />
          </label>

          {error && <p className="md:col-span-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

          <div className="flex justify-end gap-3 md:col-span-2">
            <button type="button" className="rounded-2xl border border-white/10 px-4 py-3 text-slate-300 hover:bg-white/10" onClick={onClose}>Cancel</button>
            <button disabled={isSaving} className="rounded-2xl bg-pbos-indigo px-4 py-3 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60">
              {isSaving ? "Saving…" : "Save post"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
