import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, turso } from "@/src/db";
import { calendarPosts } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import type { CalendarPlatform, CalendarStatus } from "@/src/calendar/types";

const platforms = new Set(["x", "linkedin", "instagram", "tiktok", "youtube", "newsletter", "blog", "other"]);
const statuses = new Set(["draft", "scheduled", "published", "archived"]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function cleanString(value: unknown) {
  if (value === null) return null;
  const text = typeof value === "string" ? value.trim() : undefined;
  return text === "" ? null : text;
}

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

async function assertIdeaBelongsToUser(ideaId: string | null | undefined, userId: string) {
  if (ideaId === undefined || ideaId === null) return true;
  try {
    const result = await turso.execute({
      sql: "select id from ideas where id = ? and user_id = ? limit 1",
      args: [ideaId, userId]
    });
    return result.rows.length > 0;
  } catch (error) {
    console.error("IDEA_OWNER_CHECK_FAILED", error);
    return false;
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const body = await request.json().catch(() => null);
  if (!body) return bad("Invalid JSON body");

  const updates: Partial<typeof calendarPosts.$inferInsert> = { updatedAt: new Date().toISOString() };

  if ("title" in body) {
    const title = cleanString(body.title);
    if (!title) return bad("Title is required");
    updates.title = title;
  }
  if ("content" in body) updates.content = cleanString(body.content) ?? null;
  if ("notes" in body) updates.notes = cleanString(body.notes) ?? null;
  if ("scheduledTime" in body) updates.scheduledTime = cleanString(body.scheduledTime) ?? null;
  if ("scheduledDate" in body) {
    const scheduledDate = cleanString(body.scheduledDate);
    if (!scheduledDate || !datePattern.test(scheduledDate)) return bad("scheduledDate must be YYYY-MM-DD");
    updates.scheduledDate = scheduledDate;
  }
  if ("platform" in body) {
    const platform = cleanString(body.platform) as CalendarPlatform | undefined;
    if (!platform || !platforms.has(platform)) return bad("Invalid platform");
    updates.platform = platform;
  }
  if ("status" in body) {
    const status = cleanString(body.status) as CalendarStatus | undefined;
    if (!status || !statuses.has(status)) return bad("Invalid status");
    updates.status = status;
  }
  if ("ideaId" in body) {
    const ideaId = cleanString(body.ideaId) ?? null;
    if (!(await assertIdeaBelongsToUser(ideaId, user.id))) {
      return bad("Selected idea does not belong to the current user", 403);
    }
    updates.ideaId = ideaId;
  }

  const [post] = await db
    .update(calendarPosts)
    .set(updates)
    .where(and(eq(calendarPosts.id, params.id), eq(calendarPosts.userId, user.id)))
    .returning();

  if (!post) return bad("Calendar post not found", 404);
  return NextResponse.json({ post });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const [deleted] = await db
    .delete(calendarPosts)
    .where(and(eq(calendarPosts.id, params.id), eq(calendarPosts.userId, user.id)))
    .returning();

  if (!deleted) return bad("Calendar post not found", 404);
  return NextResponse.json({ ok: true, post: deleted });
}
