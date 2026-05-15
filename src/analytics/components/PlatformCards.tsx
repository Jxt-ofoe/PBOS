"use client";

import type { ReactNode } from "react";
import { Award, Eye, TrendingDown, TrendingUp, Users } from "lucide-react";
import type { AnalyticsEntry } from "../types";
import { platformColors } from "../constants";
import { bestPerformingPlatform, buildPlatformOverview, formatNumber } from "../utils";
import { useMemo } from "react";

export function PlatformCards({ entries }: { entries: AnalyticsEntry[] }) {
  const overview = useMemo(() => buildPlatformOverview(entries), [entries]);
  const best = useMemo(() => bestPerformingPlatform(entries), [entries]);

  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 shadow-glow backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <span className="rounded-2xl bg-amber-400/20 p-3 text-amber-200"><Award size={20} /></span>
          <div>
            <p className="text-sm text-slate-400">Best performing platform</p>
            <h2 className="text-xl font-semibold text-white">{best ? best.platform : "No data yet"}</h2>
            {best && <p className="text-sm text-slate-400">{best.engagementRate.toFixed(2)}% engagement · {formatNumber(best.views)} views</p>}
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {overview.map((item) => {
          const positive = item.followerChange >= 0;
          const GrowthIcon = positive ? TrendingUp : TrendingDown;
          return (
            <section key={item.platform} className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-white">{item.platform}</h3>
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: platformColors[item.platform] }} />
              </div>
              <div className="space-y-3 text-sm">
                <Metric icon={<Users size={16} />} label="Current" value={formatNumber(item.followers)} />
                <Metric icon={<GrowthIcon size={16} />} label="Change" value={`${positive ? "+" : ""}${formatNumber(item.followerChange)}`} valueClass={positive ? "text-emerald-300" : "text-red-300"} />
                <Metric icon={<TrendingUp size={16} />} label="Engagement" value={`${item.engagementRate.toFixed(2)}%`} />
                <Metric icon={<Eye size={16} />} label="Views" value={formatNumber(item.views)} />
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Metric({ icon, label, value, valueClass = "text-white" }: { icon: ReactNode; label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-slate-400">{icon}{label}</span>
      <span className={`font-semibold ${valueClass}`}>{value}</span>
    </div>
  );
}
