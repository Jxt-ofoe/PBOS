import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { ideas } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import type { IdeaStatus } from "@/src/ideas/types";

const validStatuses = new Set(["raw", "developing", "ready", "published", "archived"]);

function clean(v: unknown) {
  const s = typeof v === "string" ? v.trim() : "";
  return s.length ? s : null;
}

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const body = await request.json().catch(() => null);
  if (!body) return bad("Invalid JSON body");

  const updates: Record<string, unknown> = { updatedAt: new Date().toISOString() };

  if (body.title !== undefined) {
    const title = clean(body.title);
    if (!title) return bad("Title is required");
    updates.title = title;
  }
  if (body.content !== undefined) updates.content = clean(body.content);
  if (body.tags !== undefined) updates.tags = clean(body.tags);
  if (body.status !== undefined) {
    const status = clean(body.status) as IdeaStatus;
    if (!validStatuses.has(status)) return bad("Invalid status");
    updates.status = status;
  }

  const [idea] = await db
    .update(ideas)
    .set(updates)
    .where(and(eq(ideas.id, params.id), eq(ideas.userId, user.id)))
    .returning();

  if (!idea) return bad("Idea not found", 404);
  return NextResponse.json({ idea });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const [idea] = await db
    .delete(ideas)
    .where(and(eq(ideas.id, params.id), eq(ideas.userId, user.id)))
    .returning();

  if (!idea) return bad("Idea not found", 404);
  return NextResponse.json({ ok: true });
}
