import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { deals } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import type { DealStatus } from "@/src/deals/types";

const statuses = new Set(["lead", "pitched", "negotiating", "paid"]);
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

  const updates: Partial<typeof deals.$inferInsert> = { updatedAt: new Date().toISOString() };

  if ("title" in body) {
    const title = clean(body.title);
    if (!title) return bad("Title is required");
    updates.title = title;
  }
  if ("company" in body) updates.company = clean(body.company) ?? null;
  if ("contactName" in body) updates.contactName = clean(body.contactName) ?? null;
  if ("contactEmail" in body) updates.contactEmail = clean(body.contactEmail) ?? null;
  if ("notes" in body) updates.notes = clean(body.notes) ?? null;
  if ("deadline" in body) {
    const deadline = clean(body.deadline);
    if (deadline && !datePattern.test(deadline)) return bad("Deadline must be YYYY-MM-DD");
    updates.deadline = deadline ?? null;
  }
  if ("value" in body) {
    const value = Number(body.value ?? 0);
    if (!Number.isFinite(value) || value < 0) return bad("Value must be a positive number");
    updates.value = value;
  }
  if ("status" in body) {
    const status = clean(body.status) as DealStatus | undefined;
    if (!status || !statuses.has(status)) return bad("Invalid deal status");
    updates.status = status;
  }

  const [deal] = await db
    .update(deals)
    .set(updates)
    .where(and(eq(deals.id, params.id), eq(deals.userId, user.id)))
    .returning();

  if (!deal) return bad("Deal not found", 404);
  return NextResponse.json({ deal });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const [deleted] = await db
    .delete(deals)
    .where(and(eq(deals.id, params.id), eq(deals.userId, user.id)))
    .returning();

  if (!deleted) return bad("Deal not found", 404);
  return NextResponse.json({ ok: true, message: "Deal deleted successfully" });
}
