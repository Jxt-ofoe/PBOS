"use client";

import { create } from "zustand";
import type { Deal, DealInput, DealStatus } from "./types";

type DealsState = {
  deals: Deal[];
  filter: string;
  error: string | null;
  isLoading: boolean;
  setInitialDeals: (deals: Deal[]) => void;
  setFilter: (filter: string) => void;
  fetchDeals: () => Promise<void>;
  createDeal: (input: DealInput) => Promise<Deal | null>;
  updateDeal: (id: string, updates: Partial<DealInput>) => Promise<boolean>;
  moveDeal: (id: string, status: DealStatus) => Promise<boolean>;
  markWon: (id: string) => Promise<boolean>;
  markLost: (id: string) => Promise<boolean>;
  deleteDeal: (id: string) => Promise<boolean>;
};

function apiError(data: unknown, fallback: string) {
  return typeof data === "object" && data && "error" in data && typeof data.error === "string" ? data.error : fallback;
}

export const useDealsStore = create<DealsState>((set, get) => ({
  deals: [],
  filter: "",
  error: null,
  isLoading: false,

  setInitialDeals: (deals) => set({ deals }),
  setFilter: (filter) => set({ filter }),

  async fetchDeals() {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch("/api/deals", { credentials: "include" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not load deals"));
      set({ deals: data.deals ?? [], isLoading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not load deals", isLoading: false });
    }
  },

  async createDeal(input) {
    set({ error: null });
    try {
      const response = await fetch("/api/deals", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not create deal"));
      set((state) => ({ deals: [data.deal, ...state.deals] }));
      return data.deal;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not create deal" });
      return null;
    }
  },

  async updateDeal(id, updates) {
    const previousDeals = get().deals;
    const previousDeal = previousDeals.find((deal) => deal.id === id);
    if (!previousDeal) return false;

    set({
      error: null,
      deals: previousDeals.map((deal) => (deal.id === id ? { ...deal, ...updates, updatedAt: new Date().toISOString() } : deal))
    });

    try {
      const response = await fetch(`/api/deals/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not update deal"));
      set((state) => ({ deals: state.deals.map((deal) => (deal.id === id ? data.deal : deal)) }));
      return true;
    } catch (error) {
      set({ deals: previousDeals, error: error instanceof Error ? error.message : "Could not update deal" });
      return false;
    }
  },

  async moveDeal(id, status) {
    const previousDeals = get().deals;
    const previousDeal = previousDeals.find((deal) => deal.id === id);
    if (!previousDeal) return false;

    set({
      error: null,
      deals: previousDeals.map((deal) => (deal.id === id ? { ...deal, status, updatedAt: new Date().toISOString() } : deal))
    });

    try {
      const response = await fetch(`/api/deals/${id}/move`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not move deal"));
      set((state) => ({ deals: state.deals.map((deal) => (deal.id === id ? data.deal : deal)) }));
      return true;
    } catch (error) {
      set({ deals: previousDeals, error: error instanceof Error ? error.message : "Could not move deal" });
      return false;
    }
  },

  async markWon(id) {
    const previousDeals = get().deals;
    const previousDeal = previousDeals.find((deal) => deal.id === id);
    if (!previousDeal) return false;

    set({
      error: null,
      deals: previousDeals.map((deal) =>
        deal.id === id ? { ...deal, won: 1, lost: 0, archived: 0, status: "paid", updatedAt: new Date().toISOString() } : deal
      )
    });

    try {
      const response = await fetch(`/api/deals/${id}/won`, { method: "PATCH", credentials: "include" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not mark deal as won"));
      set((state) => ({ deals: state.deals.map((deal) => (deal.id === id ? data.deal : deal)) }));
      return true;
    } catch (error) {
      set({ deals: previousDeals, error: error instanceof Error ? error.message : "Could not mark deal as won" });
      return false;
    }
  },

  async markLost(id) {
    const previousDeals = get().deals;
    const previousDeal = previousDeals.find((deal) => deal.id === id);
    if (!previousDeal) return false;

    set({ error: null, deals: previousDeals.filter((deal) => deal.id !== id) });

    try {
      const response = await fetch(`/api/deals/${id}/lost`, { method: "PATCH", credentials: "include" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not mark deal as lost"));
      return true;
    } catch (error) {
      set({ deals: previousDeals, error: error instanceof Error ? error.message : "Could not mark deal as lost" });
      return false;
    }
  },

  async deleteDeal(id) {
    const previousDeals = get().deals;
    const previousDeal = previousDeals.find((deal) => deal.id === id);
    if (!previousDeal) return false;

    set({ error: null, deals: previousDeals.filter((deal) => deal.id !== id) });

    try {
      const response = await fetch(`/api/deals/${id}`, { method: "DELETE", credentials: "include" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not delete deal"));
      return true;
    } catch (error) {
      set({ deals: previousDeals, error: error instanceof Error ? error.message : "Could not delete deal" });
      return false;
    }
  }
}));
