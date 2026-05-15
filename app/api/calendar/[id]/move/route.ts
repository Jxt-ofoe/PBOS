import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { calendarPosts } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const scheduledDate = typeof body?.scheduledDate === "string" ? body.scheduledDate.trim() : "";

  if (!datePattern.test(scheduledDate)) {
    return NextResponse.json({ error: "scheduledDate must be YYYY-MM-DD" }, { status: 400 });
  }

  const [post] = await db
    .update(calendarPosts)
    .set({ scheduledDate, updatedAt: new Date().toISOString() })
    .where(and(eq(calendarPosts.id, params.id), eq(calendarPosts.userId, user.id)))
    .returning();

  if (!post) return NextResponse.json({ error: "Calendar post not found" }, { status: 404 });
  return NextResponse.json({ post });
}
