"use client";

import { memo, useMemo } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { AnalyticsEntry } from "../types";
import { analyticsPlatforms, platformColors } from "../constants";
import { buildEngagementChartData, buildGrowthChartData, formatNumber } from "../utils";
import { useAnalyticsStore } from "../store";

function AnalyticsChartsBase({ entries }: { entries: AnalyticsEntry[] }) {
  const visiblePlatforms = useAnalyticsStore((state) => state.visiblePlatforms);
  const togglePlatform = useAnalyticsStore((state) => state.togglePlatform);
  const growthData = useMemo(() => buildGrowthChartData(entries), [entries]);
  const engagementData = useMemo(() => buildEngagementChartData(entries), [entries]);

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Follower growth</h2>
            <p className="text-sm text-slate-400">Toggle platforms on or off.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {analyticsPlatforms.map((platform) => (
              <button
                key={platform}
                onClick={() => togglePlatform(platform)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${visiblePlatforms[platform] ? "border-white/20 text-white" : "border-white/10 text-slate-500 opacity-60"}`}
                style={{ backgroundColor: visiblePlatforms[platform] ? `${platformColors[platform]}26` : undefined }}
              >
                {platform}
              </button>
            ))}
          </div>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={growthData}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="week" stroke="#94a3b8" tickLine={false} axisLine={false} minTickGap={24} />
              <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} tickFormatter={(value) => formatNumber(Number(value))} />
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, color: "#fff" }} formatter={(value) => formatNumber(Number(value))} />
              <Legend />
              {analyticsPlatforms.map((platform) =>
                visiblePlatforms[platform] ? (
                  <Line key={platform} type="monotone" dataKey={platform} stroke={platformColors[platform]} strokeWidth={3} dot={false} animationDuration={700} />
                ) : null
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
        <h2 className="mb-4 text-lg font-semibold text-white">Engagement rate trend</h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={engagementData}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="week" stroke="#94a3b8" tickLine={false} axisLine={false} minTickGap={24} />
              <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} tickFormatter={(value) => `${Number(value)}%`} />
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, color: "#fff" }} formatter={(value) => `${Number(value).toFixed(2)}%`} />
              <Legend />
              {analyticsPlatforms.map((platform) => (
                <Line key={platform} type="monotone" dataKey={platform} stroke={platformColors[platform]} strokeWidth={2} dot={false} animationDuration={700} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

export const AnalyticsCharts = memo(AnalyticsChartsBase);
