"use client";

import { create } from "zustand";
import type { IncomeEntry, IncomeInput, SortDirection, SortField } from "./types";

type IncomeState = {
  entries: IncomeEntry[];
  error: string | null;
  isLoading: boolean;
  sortField: SortField;
  sortDirection: SortDirection;
  setInitialEntries: (entries: IncomeEntry[]) => void;
  setSort: (field: SortField) => void;
  fetchEntries: () => Promise<void>;
  createEntry: (input: IncomeInput) => Promise<IncomeEntry | null>;
  updateEntry: (id: string, updates: Partial<IncomeInput>) => Promise<boolean>;
  deleteEntry: (id: string) => Promise<boolean>;
};

function apiError(data: unknown, fallback: string) {
  return typeof data === "object" && data && "error" in data && typeof data.error === "string" ? data.error : fallback;
}

export const useIncomeStore = create<IncomeState>((set, get) => ({
  entries: [],
  error: null,
  isLoading: false,
  sortField: "date",
  sortDirection: "desc",

  setInitialEntries: (entries) => set({ entries }),

  setSort: (field) =>
    set((state) => ({
      sortField: field,
      sortDirection: state.sortField === field && state.sortDirection === "desc" ? "asc" : "desc"
    })),

  async fetchEntries() {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch("/api/income", { credentials: "include" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not load income entries"));
      set({ entries: data.entries ?? [], isLoading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not load income entries", isLoading: false });
    }
  },

  async createEntry(input) {
    set({ error: null });
    try {
      const response = await fetch("/api/income", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not create income entry"));
      set((state) => ({ entries: [data.entry, ...state.entries] }));
      return data.entry;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not create income entry" });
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
      const response = await fetch(`/api/income/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not update income entry"));
      set((state) => ({ entries: state.entries.map((entry) => (entry.id === id ? data.entry : entry)) }));
      return true;
    } catch (error) {
      set({ entries: previousEntries, error: error instanceof Error ? error.message : "Could not update income entry" });
      return false;
    }
  },

  async deleteEntry(id) {
    const previousEntries = get().entries;
    const previousEntry = previousEntries.find((entry) => entry.id === id);
    if (!previousEntry) return false;

    set({ error: null, entries: previousEntries.filter((entry) => entry.id !== id) });

    try {
      const response = await fetch(`/api/income/${id}`, { method: "DELETE", credentials: "include" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not delete income entry"));
      return true;
    } catch (error) {
      set({ entries: previousEntries, error: error instanceof Error ? error.message : "Could not delete income entry" });
      return false;
    }
  }
}));
