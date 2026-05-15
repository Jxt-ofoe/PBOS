"use client";

import { FormEvent, useEffect, useState } from "react";
import { DollarSign, Save, X } from "lucide-react";
import type { IncomeEntry, IncomeInput, IncomeSourceType } from "../types";
import { incomeSourceTypes } from "../constants";
import { toDateKey } from "../utils";
import { useIncomeStore } from "../store";

export function IncomeForm({ editingEntry, onDone }: { editingEntry: IncomeEntry | null; onDone: () => void }) {
  const createEntry = useIncomeStore((state) => state.createEntry);
  const updateEntry = useIncomeStore((state) => state.updateEntry);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState<IncomeInput>({ amount: 0, sourceType: "Brand Deal", date: toDateKey(new Date()), notes: "" });

  useEffect(() => {
    if (editingEntry) {
      setForm({
        amount: editingEntry.amount,
        sourceType: editingEntry.sourceType,
        date: editingEntry.date,
        notes: editingEntry.notes ?? ""
      });
    }
  }, [editingEntry]);

  function setField<K extends keyof IncomeInput>(field: K, value: IncomeInput[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0) return setError("Amount must be greater than zero");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) return setError("Date must be YYYY-MM-DD");

    setIsSaving(true);
    const ok = editingEntry ? await updateEntry(editingEntry.id, form) : Boolean(await createEntry(form));
    setIsSaving(false);

    if (!ok) return setError("Could not save income entry.");

    if (!editingEntry) setForm({ amount: 0, sourceType: "Brand Deal", date: toDateKey(new Date()), notes: "" });
    onDone();
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="rounded-2xl bg-pbos-indigo/20 p-3 text-pbos-indigo"><DollarSign size={20} /></span>
          <div>
            <h2 className="font-semibold text-white">{editingEntry ? "Edit income" : "Log income"}</h2>
            <p className="text-sm text-slate-400">Track creator revenue as it lands.</p>
          </div>
        </div>
        {editingEntry && (
          <button onClick={onDone} className="rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-white/10" aria-label="Cancel edit"><X size={18} /></button>
        )}
      </div>

      <form onSubmit={submit} className="grid gap-4 lg:grid-cols-5">
        <label>
          <span className="mb-2 block text-sm text-slate-200">Amount</span>
          <input type="number" min="0" step="0.01" value={form.amount || ""} onChange={(e) => setField("amount", Number(e.target.value))} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" placeholder="2500" />
        </label>
        <label>
          <span className="mb-2 block text-sm text-slate-200">Source</span>
          <select value={form.sourceType} onChange={(e) => setField("sourceType", e.target.value as IncomeSourceType)} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo">
            {incomeSourceTypes.map((source) => <option key={source} value={source}>{source}</option>)}
          </select>
        </label>
        <label>
          <span className="mb-2 block text-sm text-slate-200">Date</span>
          <input type="date" value={form.date} onChange={(e) => setField("date", e.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" />
        </label>
        <label>
          <span className="mb-2 block text-sm text-slate-200">Notes</span>
          <input value={form.notes ?? ""} onChange={(e) => setField("notes", e.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-pbos-indigo" placeholder="Campaign, invoice, etc." />
        </label>
        <div className="flex items-end">
          <button disabled={isSaving} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-pbos-indigo px-4 py-3 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60">
            <Save size={17} /> {isSaving ? "Saving…" : editingEntry ? "Save" : "Add"}
          </button>
        </div>
        {error && <p className="lg:col-span-5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
      </form>
    </section>
  );
}
