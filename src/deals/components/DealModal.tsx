"use client";

import { FormEvent, useEffect, useState } from "react";
import type { Deal, DealInput, DealStatus } from "../types";
import { dealStatuses, dealStatusLabels } from "../constants";
import { useDealsStore } from "../store";

export default function DealModal({ deal, onClose }: { deal: Deal | null; onClose: () => void }) {
  const createDeal = useDealsStore((state) => state.createDeal);
  const updateDeal = useDealsStore((state) => state.updateDeal);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<DealInput>({ title: "", company: "", contactName: "", contactEmail: "", value: 0, status: "lead", deadline: "", notes: "" });

  useEffect(() => {
    if (deal) {
      setForm({
        title: deal.title,
        company: deal.company ?? "",
        contactName: deal.contactName ?? "",
        contactEmail: deal.contactEmail ?? "",
        value: deal.value,
        status: deal.status,
        deadline: deal.deadline ?? "",
        notes: deal.notes ?? ""
      });
    }
  }, [deal]);

  function setField<K extends keyof DealInput>(field: K, value: DealInput[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!form.title.trim()) return setError("Deal title is required");
    if (form.deadline && !/^\d{4}-\d{2}-\d{2}$/.test(form.deadline)) return setError("Deadline must be YYYY-MM-DD");

    setIsSaving(true);
    const ok = deal ? await updateDeal(deal.id, form) : Boolean(await createDeal(form));
    setIsSaving(false);
    if (!ok) return setError("Could not save deal. Check the pipeline error message and try again.");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur-sm">
      <section className="w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0f1117] p-6 shadow-glow">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-pbos-indigo">Deal Pipeline</p>
            <h2 className="mt-1 text-xl font-semibold text-white">{deal ? "Edit deal" : "New deal"}</h2>
          </div>
          <button className="rounded-xl border border-white/10 px-3 py-2 text-slate-300 hover:bg-white/10" onClick={onClose}>Close</button>
        </div>

        <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
          <label className="md:col-span-2"><span className="mb-2 block text-sm text-slate-200">Title</span><input className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.title} onChange={(e) => setField("title", e.target.value)} /></label>
          <label><span className="mb-2 block text-sm text-slate-200">Company</span><input className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.company ?? ""} onChange={(e) => setField("company", e.target.value)} /></label>
          <label><span className="mb-2 block text-sm text-slate-200">Value</span><input type="number" min="0" step="0.01" className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.value ?? 0} onChange={(e) => setField("value", Number(e.target.value))} /></label>
          <label><span className="mb-2 block text-sm text-slate-200">Contact name</span><input className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.contactName ?? ""} onChange={(e) => setField("contactName", e.target.value)} /></label>
          <label><span className="mb-2 block text-sm text-slate-200">Contact email</span><input type="email" className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.contactEmail ?? ""} onChange={(e) => setField("contactEmail", e.target.value)} /></label>
          <label><span className="mb-2 block text-sm text-slate-200">Status</span><select className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.status} onChange={(e) => setField("status", e.target.value as DealStatus)}>{dealStatuses.map((status) => <option key={status} value={status}>{dealStatusLabels[status]}</option>)}</select></label>
          <label><span className="mb-2 block text-sm text-slate-200">Deadline</span><input type="date" className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.deadline ?? ""} onChange={(e) => setField("deadline", e.target.value)} /></label>
          <label className="md:col-span-2"><span className="mb-2 block text-sm text-slate-200">Notes</span><textarea className="min-h-24 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" value={form.notes ?? ""} onChange={(e) => setField("notes", e.target.value)} /></label>
          {error && <p className="md:col-span-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
          <div className="flex justify-end gap-3 md:col-span-2"><button type="button" className="rounded-2xl border border-white/10 px-4 py-3 text-slate-300 hover:bg-white/10" onClick={onClose}>Cancel</button><button disabled={isSaving} className="rounded-2xl bg-pbos-indigo px-4 py-3 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60">{isSaving ? "Saving…" : "Save deal"}</button></div>
        </form>
      </section>
    </div>
  );
}
