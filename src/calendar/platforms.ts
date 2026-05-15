import type { CalendarPlatform, CalendarStatus } from "./types";

export const platformStyles: Record<CalendarPlatform, string> = {
  x: "border-sky-400/40 bg-sky-400/15 text-sky-100",
  linkedin: "border-blue-500/40 bg-blue-500/15 text-blue-100",
  instagram: "border-pink-400/40 bg-pink-400/15 text-pink-100",
  tiktok: "border-fuchsia-400/40 bg-fuchsia-400/15 text-fuchsia-100",
  youtube: "border-red-500/40 bg-red-500/15 text-red-100",
  newsletter: "border-amber-400/40 bg-amber-400/15 text-amber-100",
  blog: "border-emerald-400/40 bg-emerald-400/15 text-emerald-100",
  other: "border-slate-500/40 bg-slate-500/15 text-slate-100"
};

export const statusStyles: Record<CalendarStatus, string> = {
  draft: "bg-slate-500/20 text-slate-200",
  scheduled: "bg-indigo-500/20 text-indigo-200",
  published: "bg-emerald-500/20 text-emerald-200",
  archived: "bg-zinc-600/25 text-zinc-300"
};

export const platforms: CalendarPlatform[] = ["x", "linkedin", "instagram", "tiktok", "youtube", "newsletter", "blog", "other"];
export const statuses: CalendarStatus[] = ["draft", "scheduled", "published", "archived"];
