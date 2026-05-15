export type DealStatus = "lead" | "pitched" | "negotiating" | "paid";

export type Deal = {
  id: string;
  userId: string;
  title: string;
  company: string | null;
  contactName: string | null;
  contactEmail: string | null;
  value: number;
  status: DealStatus;
  deadline: string | null;
  notes: string | null;
  won: number;
  lost: number;
  archived: number;
  createdAt: string;
  updatedAt: string;
};

export type DealInput = {
  title: string;
  company?: string | null;
  contactName?: string | null;
  contactEmail?: string | null;
  value?: number;
  status?: DealStatus;
  deadline?: string | null;
  notes?: string | null;
};
