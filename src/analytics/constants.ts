import type { AnalyticsPlatform } from "./types";

export const analyticsPlatforms: AnalyticsPlatform[] = ["YouTube", "Instagram", "TikTok", "Newsletter", "X"];

export const platformColors: Record<AnalyticsPlatform, string> = {
  YouTube: "#ef4444",
  Instagram: "#ec4899",
  TikTok: "#a855f7",
  Newsletter: "#22c55e",
  X: "#38bdf8"
};
