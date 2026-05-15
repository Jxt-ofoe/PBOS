import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { deals } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import type { DealStatus } from "@/src/deals/types";

const statuses = new Set(["lead", "pitched", "negotiating", "paid"]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function clean(value: unknown) {
  const text = typeof value === "string" ? value.trim() : "";
  return text.length ? text : null;
}

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const rows = await db
    .select()
    .from(deals)
    .where(and(eq(deals.userId, user.id), eq(deals.archived, 0), eq(deals.lost, 0)))
    .orderBy(desc(deals.updatedAt));

  return NextResponse.json({ deals: rows });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const body = await request.json().catch(() => null);
  if (!body) return bad("Invalid JSON body");

  const title = clean(body.title);
  const status = (clean(body.status) ?? "lead") as DealStatus;
  const deadline = clean(body.deadline);
  const value = Number(body.value ?? 0);

  if (!title) return bad("Title is required");
  if (!statuses.has(status)) return bad("Invalid deal status");
  if (deadline && !datePattern.test(deadline)) return bad("Deadline must be YYYY-MM-DD");
  if (!Number.isFinite(value) || value < 0) return bad("Value must be a positive number");

  const now = new Date().toISOString();
  const [deal] = await db
    .insert(deals)
    .values({
      id: crypto.randomUUID(),
      userId: user.id,
      title,
      company: clean(body.company),
      contactName: clean(body.contactName),
      contactEmail: clean(body.contactEmail),
      value,
      status,
      deadline,
      notes: clean(body.notes),
      won: status === "paid" ? 1 : 0,
      lost: 0,
      archived: 0,
      createdAt: now,
      updatedAt: now
    })
    .returning();

  return NextResponse.json({ deal }, { status: 201 });
}
