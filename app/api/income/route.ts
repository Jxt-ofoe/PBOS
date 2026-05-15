import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { incomeEntries } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import type { IncomeSourceType } from "@/src/income/types";

const sources = new Set(["Brand Deal", "Affiliate", "Digital Product", "Subscription", "AdSense", "Other"]);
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

  const entries = await db
    .select()
    .from(incomeEntries)
    .where(eq(incomeEntries.userId, user.id))
    .orderBy(desc(incomeEntries.date), desc(incomeEntries.createdAt));

  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return bad("Unauthorized", 401);

  const body = await request.json().catch(() => null);
  if (!body) return bad("Invalid JSON body");

  const amount = Number(body.amount);
  const sourceType = clean(body.sourceType) as IncomeSourceType | null;
  const date = clean(body.date);

  if (!Number.isFinite(amount) || amount <= 0) return bad("Amount must be greater than zero");
  if (!sourceType || !sources.has(sourceType)) return bad("Invalid source type");
  if (!date || !datePattern.test(date)) return bad("Date must be YYYY-MM-DD");

  const [entry] = await db
    .insert(incomeEntries)
    .values({
      id: crypto.randomUUID(),
      userId: user.id,
      amount,
      sourceType,
      date,
      notes: clean(body.notes),
      createdAt: new Date().toISOString()
    })
    .returning();

  return NextResponse.json({ entry }, { status: 201 });
}
