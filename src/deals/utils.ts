import type { Deal } from "./types";

export function formatCurrency(value: number) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value || 0);
}

export function isOverdue(deal: Deal) {
  if (!deal.deadline || deal.archived || deal.won || deal.lost) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [year, month, day] = deal.deadline.split("-").map(Number);
  const deadline = new Date(year, month - 1, day);
  return deadline < today;
}

export function pipelineValue(deals: Deal[]) {
  return deals
    .filter((deal) => !deal.lost && !deal.archived)
    .reduce((total, deal) => total + Number(deal.value || 0), 0);
}
