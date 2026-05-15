"use client";

import type { CalendarPost, CalendarStatus } from "../types";
import { platformStyles, statusStyles, statuses } from "../platforms";
import { useCalendarStore } from "../store";

export function PostCard({ post, onEdit }: { post: CalendarPost; onEdit: (post: CalendarPost) => void }) {
  const updatePost = useCalendarStore((state) => state.updatePost);
  const deletePost = useCalendarStore((state) => state.deletePost);

  return (
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/calendar-post-id", post.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      className={`group rounded-xl border p-2 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${platformStyles[post.platform]}`}
    >
      <div className="flex items-start justify-between gap-2">
        <button type="button" onClick={() => onEdit(post)} className="min-w-0 text-left">
          <h3 className="truncate text-xs font-semibold">{post.title}</h3>
          <p className="mt-1 text-[10px] uppercase tracking-wide opacity-75">{post.platform}</p>
        </button>
        <button
          type="button"
          onClick={() => deletePost(post.id)}
          className="rounded-md px-1.5 text-xs opacity-0 transition hover:bg-white/10 group-hover:opacity-100"
          aria-label="Delete post"
        >
          ×
        </button>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <select
          value={post.status}
          onChange={(event) => updatePost(post.id, { status: event.target.value as CalendarStatus })}
          className={`w-full rounded-lg border border-white/10 px-2 py-1 text-[11px] outline-none ${statusStyles[post.status]}`}
          aria-label="Change status"
        >
          {statuses.map((status) => (
            <option key={status} value={status} className="bg-slate-950 text-white">
              {status}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
}
