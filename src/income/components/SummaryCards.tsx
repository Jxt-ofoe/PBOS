"use client";

import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Calendar, Star, TrendingUp } from "lucide-react";
import { formatCurrency } from "../utils";

export function SummaryCards({ summary }: { summary: { totalThisMonth: number; totalThisYear: number; growth: number; bestSource: string } }) {
  const positive = summary.growth >= 0;
  const GrowthIcon = positive ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Card icon={<Calendar size={20} />} label="Total this month" value={formatCurrency(summary.totalThisMonth)} />
      <Card icon={<TrendingUp size={20} />} label="Total this year" value={formatCurrency(summary.totalThisYear)} />
      <Card icon={<GrowthIcon size={20} />} label="Month-over-month" value={`${summary.growth.toFixed(1)}%`} valueClass={positive ? "text-emerald-300" : "text-red-300"} />
      <Card icon={<Star size={20} />} label="Best income source" value={summary.bestSource} />
    </div>
  );
}

function Card({ icon, label, value, valueClass = "text-white" }: { icon: ReactNode; label: string; value: string; valueClass?: string }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
      <div className="mb-4 inline-flex rounded-2xl bg-pbos-indigo/20 p-3 text-pbos-indigo">{icon}</div>
      <p className="text-sm text-slate-400">{label}</p>
      <p className={`mt-2 text-2xl font-semibold ${valueClass}`}>{value}</p>
    </section>
  );
}
