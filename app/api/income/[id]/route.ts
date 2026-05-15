import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { incomeEntries } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import type { IncomeSourceType } from "@/src/income/types";

const sources = new Set(["Brand Deal", "Affiliate", "Digital Product", "Subscription", "AdSense", "Other"]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function clean(value: unknown) {
  if (value === null) return null;
  const text = typeof value === "string" ? value.trim() : undefined;
  return text === "" ? null : text;
}

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const body = await request.json().catch(() => null);
  if (!body) return bad("Invalid JSON body");

  const updates: Partial<typeof incomeEntries.$inferInsert> = {};

  if ("amount" in body) {
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount <= 0) return bad("Amount must be greater than zero");
    updates.amount = amount;
  }

  if ("sourceType" in body) {
    const sourceType = clean(body.sourceType) as IncomeSourceType | undefined;
    if (!sourceType || !sources.has(sourceType)) return bad("Invalid source type");
    updates.sourceType = sourceType;
  }

  if ("date" in body) {
    const date = clean(body.date);
    if (!date || !datePattern.test(date)) return bad("Date must be YYYY-MM-DD");
    updates.date = date;
  }

  if ("notes" in body) updates.notes = clean(body.notes) ?? null;

  if (Object.keys(updates).length === 0) return bad("No valid fields to update");

  const [entry] = await db
    .update(incomeEntries)
    .set(updates)
    .where(and(eq(incomeEntries.id, params.id), eq(incomeEntries.userId, user.id)))
    .returning();

  if (!entry) return bad("Income entry not found", 404);
  return NextResponse.json({ entry });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const [deleted] = await db
    .delete(incomeEntries)
    .where(and(eq(incomeEntries.id, params.id), eq(incomeEntries.userId, user.id)))
    .returning();

  if (!deleted) return bad("Income entry not found", 404);
  return NextResponse.json({ ok: true, message: "Income entry deleted successfully" });
}
