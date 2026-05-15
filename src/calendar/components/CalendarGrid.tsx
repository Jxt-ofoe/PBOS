"use client";

import { memo, useMemo } from "react";
import type { CalendarPost, CalendarView } from "../types";
import { monthGridDays, parseDateKey, toDateKey, weekGridDays } from "../date-utils";
import { useCalendarStore } from "../store";
import { PostCard } from "./PostCard";

function CalendarGridBase({
  posts,
  view,
  anchorDate,
  onEdit,
  onCreate
}: {
  posts: CalendarPost[];
  view: CalendarView;
  anchorDate: string;
  onEdit: (post: CalendarPost) => void;
  onCreate: (date: string) => void;
}) {
  const movePost = useCalendarStore((state) => state.movePost);
  const days = useMemo(
    () => (view === "month" ? monthGridDays(parseDateKey(anchorDate)) : weekGridDays(parseDateKey(anchorDate))),
    [anchorDate, view]
  );

  const postsByDay = useMemo(() => {
    return posts.reduce<Record<string, CalendarPost[]>>((grouped, post) => {
      grouped[post.scheduledDate] ??= [];
      grouped[post.scheduledDate].push(post);
      return grouped;
    }, {});
  }, [posts]);

  const currentMonth = parseDateKey(anchorDate).getMonth();

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]">
      <div className="grid grid-cols-7 border-b border-white/10 bg-slate-950/30 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="px-3 py-3">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const dateKey = toDateKey(day);
          const dayPosts = postsByDay[dateKey] ?? [];
          const isOutsideMonth = view === "month" && day.getMonth() !== currentMonth;

          return (
            <section
              key={dateKey}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const id = event.dataTransfer.getData("text/calendar-post-id");
                if (id) movePost(id, dateKey);
              }}
              className={`min-h-36 border-b border-r border-white/10 p-2 transition hover:bg-white/[0.05] ${
                isOutsideMonth ? "bg-slate-950/30 text-slate-500" : "text-white"
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold">{day.getDate()}</span>
                <button
                  type="button"
                  onClick={() => onCreate(dateKey)}
                  className="rounded-lg px-2 py-1 text-xs text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  +
                </button>
              </div>
              <div className="space-y-2">
                {dayPosts.map((post) => (
                  <PostCard key={post.id} post={post} onEdit={onEdit} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export const CalendarGrid = memo(CalendarGridBase);
