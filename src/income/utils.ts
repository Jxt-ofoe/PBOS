import type { IncomeEntry, IncomeSourceType } from "./types";
import { incomeSourceTypes } from "./constants";

export function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function parseDateKey(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value || 0);
}

export function getLast12Months(anchor = new Date()) {
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(anchor.getFullYear(), anchor.getMonth() - (11 - index), 1);
    return {
      key: monthKey(date),
      label: date.toLocaleDateString(undefined, { month: "short" })
    };
  });
}

export function buildMonthlyRevenue(entries: IncomeEntry[]) {
  const months = getLast12Months();
  return months.map((month) => ({
    month: month.label,
    key: month.key,
    revenue: entries
      .filter((entry) => entry.date.slice(0, 7) === month.key)
      .reduce((total, entry) => total + Number(entry.amount || 0), 0)
  }));
}

export function buildSourceBreakdown(entries: IncomeEntry[]) {
  return incomeSourceTypes
    .map((source) => ({
      name: source,
      value: entries
        .filter((entry) => entry.sourceType === source)
        .reduce((total, entry) => total + Number(entry.amount || 0), 0)
    }))
    .filter((row) => row.value > 0);
}

export function calculateSummary(entries: IncomeEntry[]) {
  const now = new Date();
  const currentMonth = monthKey(now);
  const previousMonth = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const currentYear = String(now.getFullYear());

  const totalThisMonth = entries
    .filter((entry) => entry.date.slice(0, 7) === currentMonth)
    .reduce((total, entry) => total + Number(entry.amount || 0), 0);

  const totalPreviousMonth = entries
    .filter((entry) => entry.date.slice(0, 7) === previousMonth)
    .reduce((total, entry) => total + Number(entry.amount || 0), 0);

  const totalThisYear = entries
    .filter((entry) => entry.date.slice(0, 4) === currentYear)
    .reduce((total, entry) => total + Number(entry.amount || 0), 0);

  const growth = totalPreviousMonth === 0
    ? totalThisMonth > 0 ? 100 : 0
    : ((totalThisMonth - totalPreviousMonth) / totalPreviousMonth) * 100;

  const sourceTotals = incomeSourceTypes.map((source) => ({
    source,
    total: entries.filter((entry) => entry.sourceType === source).reduce((sum, entry) => sum + Number(entry.amount || 0), 0)
  }));

  const best = sourceTotals.sort((a, b) => b.total - a.total)[0];

  return {
    totalThisMonth,
    totalThisYear,
    growth: Number.isFinite(growth) ? growth : 0,
    bestSource: best?.total > 0 ? (best.source as IncomeSourceType) : "None"
  };
}
