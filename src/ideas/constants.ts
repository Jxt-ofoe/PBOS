import type { IdeaStatus } from "./types";

export const ideaStatuses: IdeaStatus[] = ["raw", "developing", "ready", "published", "archived"];

export const statusLabels: Record<IdeaStatus, string> = {
  raw: "Raw",
  developing: "Developing",
  ready: "Ready",
  published: "Published",
  archived: "Archived",
};

export const statusColors: Record<IdeaStatus, string> = {
  raw: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  developing: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  ready: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  published: "bg-pbos-indigo/20 text-indigo-300 border-indigo-500/30",
  archived: "bg-amber-500/20 text-amber-300 border-amber-500/30",
};
