"use client";

import { addDays, formatHeading, parseDateKey, startOfMonth, toDateKey } from "../date-utils";
import { useCalendarStore } from "../store";

export function CalendarToolbar() {
  const view = useCalendarStore((state) => state.view);
  const anchorDate = useCalendarStore((state) => state.anchorDate);
  const setView = useCalendarStore((state) => state.setView);
  const setAnchorDate = useCalendarStore((state) => state.setAnchorDate);
  const toggleSidePanel = useCalendarStore((state) => state.toggleSidePanel);

  function shift(direction: -1 | 1) {
    const date = parseDateKey(anchorDate);
    if (view === "week") setAnchorDate(toDateKey(addDays(date, direction * 7)));
    else setAnchorDate(toDateKey(new Date(date.getFullYear(), date.getMonth() + direction, 1)));
  }

  return (
    <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-pbos-indigo">Content Calendar</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">{formatHeading(view, anchorDate)}</h1>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button className="rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/10" onClick={() => shift(-1)}>
          Previous
        </button>
        <button className="rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/10" onClick={() => setAnchorDate(toDateKey(new Date()))}>
          Today
        </button>
        <button className="rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/10" onClick={() => shift(1)}>
          Next
        </button>
        <div className="ml-0 flex rounded-xl border border-white/10 p-1 lg:ml-2">
          <button
            className={`rounded-lg px-3 py-1.5 text-sm ${view === "month" ? "bg-pbos-indigo text-white" : "text-slate-300"}`}
            onClick={() => {
              setView("month");
              setAnchorDate(toDateKey(startOfMonth(parseDateKey(anchorDate))));
            }}
          >
            Month
          </button>
          <button
            className={`rounded-lg px-3 py-1.5 text-sm ${view === "week" ? "bg-pbos-indigo text-white" : "text-slate-300"}`}
            onClick={() => setView("week")}
          >
            Week
          </button>
        </div>
        <button className="rounded-xl bg-pbos-indigo px-3 py-2 text-sm font-semibold text-white lg:hidden" onClick={toggleSidePanel}>
          Ideas
        </button>
      </div>
    </div>
  );
}
