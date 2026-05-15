import type { DealStatus } from "./types";

export const dealStatuses: DealStatus[] = ["lead", "pitched", "negotiating", "paid"];

export const dealStatusLabels: Record<DealStatus, string> = {
  lead: "Lead",
  pitched: "Pitched",
  negotiating: "Negotiating",
  paid: "Paid"
};

export const columnStyles: Record<DealStatus, string> = {
  lead: "border-sky-400/30 bg-sky-400/10",
  pitched: "border-indigo-400/30 bg-indigo-400/10",
  negotiating: "border-amber-400/30 bg-amber-400/10",
  paid: "border-emerald-400/30 bg-emerald-400/10"
};
