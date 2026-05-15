"use client";

import { create } from "zustand";
import type { AnalyticsEntry, AnalyticsInput, AnalyticsPlatform, AnalyticsSortDirection, AnalyticsSortField } from "./types";
import { analyticsPlatforms } from "./constants";
import { sixMonthsAgoKey } from "./utils";

type AnalyticsState = {
  entries: AnalyticsEntry[];
  visiblePlatforms: Record<AnalyticsPlatform, boolean>;
  error: string | null;
  isLoading: boolean;
  sortField: AnalyticsSortField;
  sortDirection: AnalyticsSortDirection;
  setInitialEntries: (entries: AnalyticsEntry[]) => void;
  setSort: (field: AnalyticsSortField) => void;
  togglePlatform: (platform: AnalyticsPlatform) => void;
  fetchEntries: () => Promise<void>;
  createEntry: (input: AnalyticsInput) => Promise<AnalyticsEntry | null>;
  updateEntry: (id: string, updates: Partial<AnalyticsInput>) => Promise<boolean>;
  deleteEntry: (id: string) => Promise<boolean>;
};

function apiError(data: unknown, fallback: string) {
  return typeof data === "object" && data && "error" in data && typeof data.error === "string" ? data.error : fallback;
}

const initialVisibility = analyticsPlatforms.reduce<Record<AnalyticsPlatform, boolean>>((acc, platform) => {
  acc[platform] = true;
  return acc;
}, {} as Record<AnalyticsPlatform, boolean>);

let toggleTimer: ReturnType<typeof setTimeout> | null = null;

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
  entries: [],
  visiblePlatforms: initialVisibility,
  error: null,
  isLoading: false,
  sortField: "weekOf",
  sortDirection: "desc",

  setInitialEntries: (entries) => set({ entries }),

  setSort: (field) =>
    set((state) => ({
      sortField: field,
      sortDirection: state.sortField === field && state.sortDirection === "desc" ? "asc" : "desc"
    })),

  togglePlatform: (platform) => {
    if (toggleTimer) clearTimeout(toggleTimer);
    toggleTimer = setTimeout(() => {
      set((state) => ({
        visiblePlatforms: { ...state.visiblePlatforms, [platform]: !state.visiblePlatforms[platform] }
      }));
    }, 120);
  },

  async fetchEntries() {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`/api/analytics?since=${sixMonthsAgoKey()}`, { credentials: "include" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not load analytics entries"));
      set({ entries: data.entries ?? [], isLoading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not load analytics entries", isLoading: false });
    }
  },

  async createEntry(input) {
    set({ error: null });
    try {
      const response = await fetch("/api/analytics", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not create analytics entry"));
      set((state) => ({ entries: [data.entry, ...state.entries] }));
      return data.entry;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not create analytics entry" });
      return null;
    }
  },

  async updateEntry(id, updates) {
    const previousEntries = get().entries;
    const previousEntry = previousEntries.find((entry) => entry.id === id);
    if (!previousEntry) return false;

    set({
      error: null,
      entries: previousEntries.map((entry) => (entry.id === id ? { ...entry, ...updates } : entry))
    });

    try {
      const response = await fetch(`/api/analytics/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not update analytics entry"));
      set((state) => ({ entries: state.entries.map((entry) => (entry.id === id ? data.entry : entry)) }));
      return true;
    } catch (error) {
      set({ entries: previousEntries, error: error instanceof Error ? error.message : "Could not update analytics entry" });
      return false;
    }
  },

  async deleteEntry(id) {
    const previousEntries = get().entries;
    const previousEntry = previousEntries.find((entry) => entry.id === id);
    if (!previousEntry) return false;

    set({ error: null, entries: previousEntries.filter((entry) => entry.id !== id) });

    try {
      const response = await fetch(`/api/analytics/${id}`, { method: "DELETE", credentials: "include" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not delete analytics entry"));
      return true;
    } catch (error) {
      set({ entries: previousEntries, error: error instanceof Error ? error.message : "Could not delete analytics entry" });
      return false;
    }
  }
}));
