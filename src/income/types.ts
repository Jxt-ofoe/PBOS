export type IncomeSourceType = "Brand Deal" | "Affiliate" | "Digital Product" | "Subscription" | "AdSense" | "Other";

export type IncomeEntry = {
  id: string;
  userId: string;
  amount: number;
  sourceType: IncomeSourceType;
  date: string;
  notes: string | null;
  createdAt: string;
};

export type IncomeInput = {
  amount: number;
  sourceType: IncomeSourceType;
  date: string;
  notes?: string | null;
};

export type SortField = "date" | "amount";
export type SortDirection = "asc" | "desc";
