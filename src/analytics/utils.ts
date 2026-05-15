import type { AnalyticsEntry, AnalyticsPlatform } from "./types";
import { analyticsPlatforms } from "./constants";

export function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function startOfWeek(date: Date) {
  const next = new Date(date);
  const day = next.getDay();
  next.setDate(next.getDate() - day);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function defaultWeekOf() {
  return toDateKey(startOfWeek(new Date()));
}

export function sixMonthsAgoKey() {
  const date = new Date();
  date.setMonth(date.getMonth() - 6);
  return toDateKey(date);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat().format(value || 0);
}

export function latestEntryForPlatform(entries: AnalyticsEntry[], platform: AnalyticsPlatform) {
  return entries
    .filter((entry) => entry.platform === platform)
    .sort((a, b) => b.weekOf.localeCompare(a.weekOf))[0];
}

export function previousEntryForPlatform(entries: AnalyticsEntry[], platform: AnalyticsPlatform, beforeWeek: string) {
  return entries
    .filter((entry) => entry.platform === platform && entry.weekOf < beforeWeek)
    .sort((a, b) => b.weekOf.localeCompare(a.weekOf))[0];
}

export function buildPlatformOverview(entries: AnalyticsEntry[]) {
  return analyticsPlatforms.map((platform) => {
    const current = latestEntryForPlatform(entries, platform);
    const previous = current ? previousEntryForPlatform(entries, platform, current.weekOf) : undefined;
    return {
      platform,
      followers: current?.followers ?? 0,
      followerChange: (current?.followers ?? 0) - (previous?.followers ?? 0),
      engagementRate: current?.engagementRate ?? 0,
      views: current?.views ?? 0,
      weekOf: current?.weekOf ?? null
    };
  });
}

export function bestPerformingPlatform(entries: AnalyticsEntry[]) {
  const overview = buildPlatformOverview(entries);
  const best = overview
    .filter((item) => item.engagementRate > 0 || item.views > 0 || item.followers > 0)
    .sort((a, b) => b.engagementRate - a.engagementRate || b.views - a.views)[0];
  return best ?? null;
}

export function buildGrowthChartData(entries: AnalyticsEntry[]) {
  const weeks = Array.from(new Set(entries.map((entry) => entry.weekOf))).sort();
  return weeks.map((week) => {
    const row: Record<string, string | number> = { week };
    analyticsPlatforms.forEach((platform) => {
      const entry = entries
        .filter((item) => item.platform === platform && item.weekOf <= week)
        .sort((a, b) => b.weekOf.localeCompare(a.weekOf))[0];
      row[platform] = entry?.followers ?? 0;
    });
    return row;
  });
}

export function buildEngagementChartData(entries: AnalyticsEntry[]) {
  const weeks = Array.from(new Set(entries.map((entry) => entry.weekOf))).sort();
  return weeks.map((week) => {
    const row: Record<string, string | number> = { week };
    analyticsPlatforms.forEach((platform) => {
      const entry = entries.find((item) => item.platform === platform && item.weekOf === week);
      row[platform] = entry?.engagementRate ?? 0;
    });
    return row;
  });
}
