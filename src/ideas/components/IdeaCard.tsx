"use client";

import type { Idea } from "../types";
import { statusLabels, statusColors } from "../constants";
import { useIdeasStore } from "../store";

export function IdeaCard({ idea, onEdit }: { idea: Idea; onEdit: (idea: Idea) => void }) {
  const deleteIdea = useIdeasStore((s) => s.deleteIdea);
  const tags = idea.tags ? idea.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 hover:bg-white/[0.07] transition">
      <div className="flex items-start justify-between gap-2">
        <p className="font-medium text-white leading-snug">{idea.title}</p>
        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium ${statusColors[idea.status]}`}>
          {statusLabels[idea.status]}
        </span>
      </div>
      {idea.content && <p className="mt-2 text-sm text-slate-400 line-clamp-2">{idea.content}</p>}
      {tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {tags.map((tag) => (
            <span key={tag} className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-300">{tag}</span>
          ))}
        </div>
      )}
      <div className="mt-4 flex gap-2">
        <button onClick={() => onEdit(idea)} className="rounded-xl bg-white/10 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/20">
          Edit
        </button>
        <button onClick={() => deleteIdea(idea.id)} className="rounded-xl bg-red-500/10 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/20">
          Delete
        </button>
      </div>
    </div>
  );
}
