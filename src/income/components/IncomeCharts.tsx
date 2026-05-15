"use client";

import { memo, useMemo } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { IncomeEntry, IncomeSourceType } from "../types";
import { buildMonthlyRevenue, buildSourceBreakdown, formatCurrency } from "../utils";
import { sourceColors } from "../constants";

function IncomeChartsBase({ entries }: { entries: IncomeEntry[] }) {
  const monthlyData = useMemo(() => buildMonthlyRevenue(entries), [entries]);
  const sourceData = useMemo(() => buildSourceBreakdown(entries), [entries]);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(20rem,0.8fr)]">
      <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
        <h2 className="mb-4 text-lg font-semibold text-white">Monthly revenue · last 12 months</h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData}>
              <XAxis dataKey="month" stroke="#94a3b8" tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} tickFormatter={(value) => `$${Number(value) / 1000}k`} />
              <Tooltip
                cursor={{ fill: "rgba(99,102,241,0.08)" }}
                contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, color: "#fff" }}
                formatter={(value) => formatCurrency(Number(value))}
              />
              <Bar dataKey="revenue" fill="#6366f1" radius={[10, 10, 0, 0]} animationDuration={700} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
        <h2 className="mb-4 text-lg font-semibold text-white">Revenue by source</h2>
        <div className="h-80">
          {sourceData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sourceData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={105} paddingAngle={3} animationDuration={700}>
                  {sourceData.map((entry) => (
                    <Cell key={entry.name} fill={sourceColors[entry.name as IncomeSourceType]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, color: "#fff" }}
                  formatter={(value) => formatCurrency(Number(value))}
                />
                <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-white/10 text-sm text-slate-400">
              Add income to see source breakdown.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export const IncomeCharts = memo(IncomeChartsBase);
