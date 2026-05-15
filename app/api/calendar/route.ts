import { NextResponse } from "next/server";
import { and, between, eq } from "drizzle-orm";
import { db, turso } from "@/src/db";
import { calendarPosts } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import type { CalendarPlatform, CalendarStatus } from "@/src/calendar/types";

const platforms = new Set(["x", "linkedin", "instagram", "tiktok", "youtube", "newsletter", "blog", "other"]);
const statuses = new Set(["draft", "scheduled", "published", "archived"]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function cleanString(value: unknown) {
  const text = typeof value === "string" ? value.trim() : "";
  return text.length ? text : null;
}

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

async function assertIdeaBelongsToUser(ideaId: string | null, userId: string) {
  if (!ideaId) return true;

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

async function getIdeasForUser(userId: string) {
  try {
    const result = await turso.execute({
      sql: "select id, title, content, status, created_at from ideas where user_id = ? order by created_at desc limit 200",
      args: [userId]
    });

    return result.rows.map((row) => ({
      id: String(row.id),
      title: String(row.title ?? "Untitled idea"),
      content: row.content ? String(row.content) : null,
      status: row.status ? String(row.status) : null,
      createdAt: row.created_at ? String(row.created_at) : null
    }));
  } catch (error) {
    // Keeps the calendar stable if the Idea Vault module/table has not been installed yet.
    console.warn("IDEAS_TABLE_UNAVAILABLE", error);
    return [];
  }
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const { searchParams } = new URL(request.url);
  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const includeIdeas = searchParams.get("includeIdeas") === "true";

  if (!start || !end || !datePattern.test(start) || !datePattern.test(end)) {
    return bad("Valid start and end dates are required as YYYY-MM-DD");
  }

  const posts = await db
    .select()
    .from(calendarPosts)
    .where(and(eq(calendarPosts.userId, user.id), between(calendarPosts.scheduledDate, start, end)))
    .orderBy(calendarPosts.scheduledDate, calendarPosts.scheduledTime);

  const ideas = includeIdeas ? await getIdeasForUser(user.id) : undefined;

  return NextResponse.json({ posts, ideas });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const body = await request.json().catch(() => null);
  if (!body) return bad("Invalid JSON body");

  const title = cleanString(body.title);
  const ideaId = cleanString(body.ideaId);
  const scheduledDate = cleanString(body.scheduledDate);
  const platform = (cleanString(body.platform) ?? "other") as CalendarPlatform;
  const status = (cleanString(body.status) ?? "draft") as CalendarStatus;

  if (!title) return bad("Title is required");
  if (!scheduledDate || !datePattern.test(scheduledDate)) return bad("scheduledDate must be YYYY-MM-DD");
  if (!platforms.has(platform)) return bad("Invalid platform");
  if (!statuses.has(status)) return bad("Invalid status");

  if (!(await assertIdeaBelongsToUser(ideaId, user.id))) {
    return bad("Selected idea does not belong to the current user", 403);
  }

  const now = new Date().toISOString();
  const [post] = await db
    .insert(calendarPosts)
    .values({
      id: crypto.randomUUID(),
      userId: user.id,
      ideaId,
      title,
      content: cleanString(body.content),
      platform,
      status,
      scheduledDate,
      scheduledTime: cleanString(body.scheduledTime),
      notes: cleanString(body.notes),
      createdAt: now,
      updatedAt: now
    })
    .returning();

  return NextResponse.json({ post }, { status: 201 });
}
