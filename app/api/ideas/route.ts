import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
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

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const rows = await db.select().from(ideas).where(eq(ideas.userId, user.id)).orderBy(desc(ideas.createdAt));
  return NextResponse.json({ ideas: rows });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const body = await request.json().catch(() => null);
  if (!body) return bad("Invalid JSON body");

  const title = clean(body.title);
  if (!title) return bad("Title is required");

  const status = (clean(body.status) ?? "raw") as IdeaStatus;
  if (!validStatuses.has(status)) return bad("Invalid status");

  const now = new Date().toISOString();
  const [idea] = await db.insert(ideas).values({
    id: crypto.randomUUID(),
    userId: user.id,
    title,
    content: clean(body.content),
    status,
    tags: clean(body.tags),
    createdAt: now,
    updatedAt: now,
  }).returning();

  return NextResponse.json({ idea }, { status: 201 });
}
