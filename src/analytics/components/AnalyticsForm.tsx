"use client";

import { FormEvent, useEffect, useState } from "react";
import { BarChart3, Save, X } from "lucide-react";
import type { AnalyticsEntry, AnalyticsInput, AnalyticsPlatform } from "../types";
import { analyticsPlatforms } from "../constants";
import { defaultWeekOf } from "../utils";
import { useAnalyticsStore } from "../store";

export function AnalyticsForm({ editingEntry, onDone }: { editingEntry: AnalyticsEntry | null; onDone: () => void }) {
  const createEntry = useAnalyticsStore((state) => state.createEntry);
  const updateEntry = useAnalyticsStore((state) => state.updateEntry);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<AnalyticsInput>({
    platform: "YouTube",
    weekOf: defaultWeekOf(),
    followers: 0,
    views: 0,
    engagementRate: 0,
    topPost: "",
    notes: ""
  });

  useEffect(() => {
    if (editingEntry) {
      setForm({
        platform: editingEntry.platform,
        weekOf: editingEntry.weekOf,
        followers: editingEntry.followers,
        views: editingEntry.views,
        engagementRate: editingEntry.engagementRate,
        topPost: editingEntry.topPost ?? "",
        notes: editingEntry.notes ?? ""
      });
    }
  }, [editingEntry]);

  function setField<K extends keyof AnalyticsInput>(field: K, value: AnalyticsInput[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.weekOf)) return setError("Week of must be YYYY-MM-DD");
    if (Number(form.followers) < 0 || Number(form.views) < 0 || Number(form.engagementRate) < 0) {
      return setError("Followers, views, and engagement rate must be non-negative");
    }

    setIsSaving(true);
    const ok = editingEntry ? await updateEntry(editingEntry.id, form) : Boolean(await createEntry(form));
    setIsSaving(false);

    if (!ok) return setError("Could not save analytics entry.");

    if (!editingEntry) {
      setForm({ platform: "YouTube", weekOf: defaultWeekOf(), followers: 0, views: 0, engagementRate: 0, topPost: "", notes: "" });
    }
    onDone();
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="rounded-2xl bg-pbos-indigo/20 p-3 text-pbos-indigo"><BarChart3 size={20} /></span>
          <div>
            <h2 className="font-semibold text-white">{editingEntry ? "Edit weekly stats" : "Log weekly stats"}</h2>
            <p className="text-sm text-slate-400">Track growth across every creator platform.</p>
          </div>
        </div>
        {editingEntry && <button onClick={onDone} className="rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-white/10"><X size={18} /></button>}
      </div>

      <form onSubmit={submit} className="grid gap-4 lg:grid-cols-4">
        <label>
          <span className="mb-2 block text-sm text-slate-200">Platform</span>
          <select value={form.platform} onChange={(e) => setField("platform", e.target.value as AnalyticsPlatform)} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo">
            {analyticsPlatforms.map((platform) => <option key={platform} value={platform}>{platform}</option>)}
          </select>
        </label>
        <label>
          <span className="mb-2 block text-sm text-slate-200">Week of</span>
          <input type="date" value={form.weekOf} onChange={(e) => setField("weekOf", e.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" />
        </label>
        <label>
          <span className="mb-2 block text-sm text-slate-200">Followers/subscribers</span>
          <input type="number" min="0" step="1" value={form.followers ?? 0} onChange={(e) => setField("followers", Number(e.target.value))} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" />
        </label>
        <label>
          <span className="mb-2 block text-sm text-slate-200">Views/impressions</span>
          <input type="number" min="0" step="1" value={form.views ?? 0} onChange={(e) => setField("views", Number(e.target.value))} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" />
        </label>
        <label>
          <span className="mb-2 block text-sm text-slate-200">Engagement rate (%)</span>
          <input type="number" min="0" step="0.01" value={form.engagementRate ?? 0} onChange={(e) => setField("engagementRate", Number(e.target.value))} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" />
        </label>
        <label className="lg:col-span-2">
          <span className="mb-2 block text-sm text-slate-200">Top post title or link</span>
          <input value={form.topPost ?? ""} onChange={(e) => setField("topPost", e.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" placeholder="Best post this week" />
        </label>
        <label>
          <span className="mb-2 block text-sm text-slate-200">Notes</span>
          <input value={form.notes ?? ""} onChange={(e) => setField("notes", e.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" placeholder="Context, experiments…" />
        </label>
        <div className="flex items-end lg:col-span-4">
          <button disabled={isSaving} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-pbos-indigo px-4 py-3 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 sm:w-auto sm:px-6">
            <Save size={17} /> {isSaving ? "Saving…" : editingEntry ? "Save stats" : "Add stats"}
          </button>
        </div>
        {error && <p className="lg:col-span-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
      </form>
    </section>
  );
}
