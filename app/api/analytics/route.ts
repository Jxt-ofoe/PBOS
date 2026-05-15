import { NextResponse } from "next/server";
import { and, desc, eq, gte } from "drizzle-orm";
import { db } from "@/src/db";
import { analyticsEntries } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import { sixMonthsAgoKey } from "@/src/analytics/utils";
import type { AnalyticsPlatform } from "@/src/analytics/types";

const platforms = new Set(["YouTube", "Instagram", "TikTok", "Newsletter", "X"]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function clean(value: unknown) {
  const text = typeof value === "string" ? value.trim() : "";
  return text.length ? text : null;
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

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const { searchParams } = new URL(request.url);
  const since = searchParams.get("since") ?? sixMonthsAgoKey();
  if (!datePattern.test(since)) return bad("since must be YYYY-MM-DD");

  const entries = await db
    .select()
    .from(analyticsEntries)
    .where(and(eq(analyticsEntries.userId, user.id), gte(analyticsEntries.weekOf, since)))
    .orderBy(desc(analyticsEntries.weekOf), analyticsEntries.platform);

  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const body = await request.json().catch(() => null);
  if (!body) return bad("Invalid JSON body");

  try {
    const platform = clean(body.platform) as AnalyticsPlatform | null;
    const weekOf = clean(body.weekOf);
    if (!platform || !platforms.has(platform)) return bad("Invalid platform");
    if (!weekOf || !datePattern.test(weekOf)) return bad("weekOf must be YYYY-MM-DD");

    const [entry] = await db
      .insert(analyticsEntries)
      .values({
        id: crypto.randomUUID(),
        userId: user.id,
        platform,
        weekOf,
        followers: nonNegativeInteger(body.followers, "followers"),
        views: nonNegativeInteger(body.views, "views"),
        engagementRate: nonNegativeReal(body.engagementRate, "engagementRate"),
        topPost: clean(body.topPost),
        notes: clean(body.notes),
        createdAt: new Date().toISOString()
      })
      .returning();

    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    return bad(error instanceof Error ? error.message : "Could not create analytics entry");
  }
}
