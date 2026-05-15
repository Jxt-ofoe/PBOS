import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { analyticsEntries } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import type { AnalyticsPlatform } from "@/src/analytics/types";

const platforms = new Set(["YouTube", "Instagram", "TikTok", "Newsletter", "X"]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function clean(value: unknown) {
  if (value === null) return null;
  const text = typeof value === "string" ? value.trim() : undefined;
  return text === "" ? null : text;
}

function nonNegativeInteger(value: unknown, field: string) {
  const number = Number(value ?? 0);
  if (!Number.isInteger(number) || number < 0) throw new Error(`${field} must be a non-negative integer`);
  return number;
}

function nonNegativeReal(value: unknown, field: string) {
  const number = Number(value ?? 0);
  if (!Number.isFinite(number) || number < 0) throw new Error(`${field} must be a non-negative number`);
  return number;
}

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const body = await request.json().catch(() => null);
  if (!body) return bad("Invalid JSON body");

  try {
    const updates: Partial<typeof analyticsEntries.$inferInsert> = {};

    if ("platform" in body) {
      const platform = clean(body.platform) as AnalyticsPlatform | undefined;
      if (!platform || !platforms.has(platform)) return bad("Invalid platform");
      updates.platform = platform;
    }
    if ("weekOf" in body) {
      const weekOf = clean(body.weekOf);
      if (!weekOf || !datePattern.test(weekOf)) return bad("weekOf must be YYYY-MM-DD");
      updates.weekOf = weekOf;
    }
    if ("followers" in body) updates.followers = nonNegativeInteger(body.followers, "followers");
    if ("views" in body) updates.views = nonNegativeInteger(body.views, "views");
    if ("engagementRate" in body) updates.engagementRate = nonNegativeReal(body.engagementRate, "engagementRate");
    if ("topPost" in body) updates.topPost = clean(body.topPost) ?? null;
    if ("notes" in body) updates.notes = clean(body.notes) ?? null;

    if (Object.keys(updates).length === 0) return bad("No valid fields to update");

    const [entry] = await db
      .update(analyticsEntries)
      .set(updates)
      .where(and(eq(analyticsEntries.id, params.id), eq(analyticsEntries.userId, user.id)))
      .returning();

    if (!entry) return bad("Analytics entry not found", 404);
    return NextResponse.json({ entry });
  } catch (error) {
    return bad(error instanceof Error ? error.message : "Could not update analytics entry");
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const [deleted] = await db
    .delete(analyticsEntries)
    .where(and(eq(analyticsEntries.id, params.id), eq(analyticsEntries.userId, user.id)))
    .returning();

  if (!deleted) return bad("Analytics entry not found", 404);
  return NextResponse.json({ ok: true, message: "Analytics entry deleted successfully" });
}
