import type { IncomeSourceType } from "./types";

export const incomeSourceTypes: IncomeSourceType[] = [
  "Brand Deal",
  "Affiliate",
  "Digital Product",
  "Subscription",
  "AdSense",
  "Other"
];

export const sourceColors: Record<IncomeSourceType, string> = {
  "Brand Deal": "#6366f1",
  Affiliate: "#22c55e",
  "Digital Product": "#f59e0b",
  Subscription: "#06b6d4",
  AdSense: "#ef4444",
  Other: "#a855f7"
};
