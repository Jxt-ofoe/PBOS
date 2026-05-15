"use client";

import { create } from "zustand";
import type { Idea, IdeaInput, IdeaStatus } from "./types";

type IdeasState = {
  ideas: Idea[];
  filter: string;
  statusFilter: IdeaStatus | "all";
  error: string | null;
  setInitialIdeas: (ideas: Idea[]) => void;
  setFilter: (filter: string) => void;
  setStatusFilter: (status: IdeaStatus | "all") => void;
  createIdea: (input: IdeaInput) => Promise<Idea | null>;
  updateIdea: (id: string, updates: Partial<IdeaInput>) => Promise<boolean>;
  deleteIdea: (id: string) => Promise<boolean>;
};

function apiError(data: unknown, fallback: string) {
  return typeof data === "object" && data && "error" in data && typeof data.error === "string"
    ? data.error
    : fallback;
}

export const useIdeasStore = create<IdeasState>((set, get) => ({
  ideas: [],
  filter: "",
  statusFilter: "all",
  error: null,

  setInitialIdeas: (ideas) => set({ ideas }),
  setFilter: (filter) => set({ filter }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),

  async createIdea(input) {
    set({ error: null });
    try {
      const res = await fetch("/api/ideas", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(apiError(data, "Could not create idea"));
      set((s) => ({ ideas: [data.idea, ...s.ideas] }));
      return data.idea;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not create idea" });
      return null;
    }
  },

  async updateIdea(id, updates) {
    const prev = get().ideas;
    set({
      error: null,
      ideas: prev.map((i) => (i.id === id ? { ...i, ...updates, updatedAt: new Date().toISOString() } : i)),
    });
    try {
      const res = await fetch(`/api/ideas/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(apiError(data, "Could not update idea"));
      set((s) => ({ ideas: s.ideas.map((i) => (i.id === id ? data.idea : i)) }));
      return true;
    } catch (error) {
      set({ ideas: prev, error: error instanceof Error ? error.message : "Could not update idea" });
      return false;
    }
  },

  async deleteIdea(id) {
    const prev = get().ideas;
    set({ error: null, ideas: prev.filter((i) => i.id !== id) });
    try {
      const res = await fetch(`/api/ideas/${id}`, { method: "DELETE", credentials: "include" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(apiError(data, "Could not delete idea"));
      return true;
    } catch (error) {
      set({ ideas: prev, error: error instanceof Error ? error.message : "Could not delete idea" });
      return false;
    }
  },
}));
