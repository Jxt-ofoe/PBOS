"use client";

import { create } from "zustand";
import type { CalendarIdea, CalendarPost, CalendarPostInput, CalendarView } from "./types";
import { getVisibleRange, toDateKey } from "./date-utils";

type CalendarState = {
  posts: CalendarPost[];
  ideas: CalendarIdea[];
  view: CalendarView;
  anchorDate: string;
  isLoading: boolean;
  error: string | null;
  isSidePanelOpen: boolean;
  setView: (view: CalendarView) => void;
  setAnchorDate: (date: string) => void;
  toggleSidePanel: () => void;
  fetchVisibleRange: () => Promise<void>;
  createPost: (input: CalendarPostInput) => Promise<CalendarPost | null>;
  updatePost: (id: string, updates: Partial<CalendarPostInput>) => Promise<boolean>;
  movePost: (id: string, scheduledDate: string) => Promise<boolean>;
  deletePost: (id: string) => Promise<boolean>;
};

const moveTimers = new Map<string, ReturnType<typeof setTimeout>>();

function apiError(data: unknown, fallback: string) {
  return typeof data === "object" && data && "error" in data && typeof data.error === "string" ? data.error : fallback;
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  posts: [],
  ideas: [],
  view: "month",
  anchorDate: toDateKey(new Date()),
  isLoading: false,
  error: null,
  isSidePanelOpen: false,

  setView: (view) => set({ view }),
  setAnchorDate: (anchorDate) => set({ anchorDate }),
  toggleSidePanel: () => set((state) => ({ isSidePanelOpen: !state.isSidePanelOpen })),

  async fetchVisibleRange() {
    const { view, anchorDate } = get();
    const range = getVisibleRange(view, anchorDate);
    set({ isLoading: true, error: null });

    try {
      const response = await fetch(`/api/calendar?start=${range.start}&end=${range.end}&includeIdeas=true`, {
        credentials: "include"
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not load calendar"));
      set({ posts: data.posts ?? [], ideas: data.ideas ?? [], isLoading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not load calendar", isLoading: false });
    }
  },

  async createPost(input) {
    set({ error: null });
    try {
      const response = await fetch("/api/calendar", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not create post"));
      set((state) => ({ posts: [...state.posts, data.post] }));
      return data.post;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not create post" });
      return null;
    }
  },

  async updatePost(id, updates) {
    const previousPosts = get().posts;
    const previousPost = previousPosts.find((post) => post.id === id);
    if (!previousPost) return false;

    set({
      error: null,
      posts: previousPosts.map((post) => (post.id === id ? { ...post, ...updates, updatedAt: new Date().toISOString() } : post))
    });

    try {
      const response = await fetch(`/api/calendar/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not update post"));
      set((state) => ({ posts: state.posts.map((post) => (post.id === id ? data.post : post)) }));
      return true;
    } catch (error) {
      // Roll back optimistic status/edit changes on API failure.
      set({
        posts: previousPosts,
        error: error instanceof Error ? error.message : "Could not update post"
      });
      return false;
    }
  },

  async movePost(id, scheduledDate) {
    const previousPosts = get().posts;
    const previousPost = previousPosts.find((post) => post.id === id);
    if (!previousPost) return false;

    set({
      error: null,
      posts: previousPosts.map((post) => (post.id === id ? { ...post, scheduledDate, updatedAt: new Date().toISOString() } : post))
    });

    if (moveTimers.has(id)) clearTimeout(moveTimers.get(id));

    return new Promise((resolve) => {
      const timer = setTimeout(async () => {
        moveTimers.delete(id);
        try {
          const response = await fetch(`/api/calendar/${id}/move`, {
            method: "PATCH",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ scheduledDate })
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(apiError(data, "Could not move post"));
          set((state) => ({ posts: state.posts.map((post) => (post.id === id ? data.post : post)) }));
          resolve(true);
        } catch (error) {
          // Roll back optimistic drag updates on API failure.
          set({
            posts: get().posts.map((post) => (post.id === id ? previousPost : post)),
            error: error instanceof Error ? error.message : "Could not move post"
          });
          resolve(false);
        }
      }, 400);
      moveTimers.set(id, timer);
    });
  },

  async deletePost(id) {
    const previousPosts = get().posts;
    const post = previousPosts.find((item) => item.id === id);
    if (!post) return false;

    set({ error: null, posts: previousPosts.filter((item) => item.id !== id) });

    try {
      const response = await fetch(`/api/calendar/${id}`, {
        method: "DELETE",
        credentials: "include"
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(apiError(data, "Could not delete post"));
      return true;
    } catch (error) {
      // Roll back optimistic delete on API failure.
      set({
        posts: previousPosts,
        error: error instanceof Error ? error.message : "Could not delete post"
      });
      return false;
    }
  }
}));
