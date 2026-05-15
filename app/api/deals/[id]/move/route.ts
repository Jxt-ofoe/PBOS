import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { deals } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import type { DealStatus } from "@/src/deals/types";

const statuses = new Set(["lead", "pitched", "negotiating", "paid"]);

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const status = typeof body?.status === "string" ? (body.status.trim() as DealStatus) : null;
  if (!status || !statuses.has(status)) {
    return NextResponse.json({ error: "Invalid deal status" }, { status: 400 });
  }

  const [deal] = await db
    .update(deals)
    .set({ status, updatedAt: new Date().toISOString() })
    .where(and(eq(deals.id, params.id), eq(deals.userId, user.id)))
    .returning();

  if (!deal) return NextResponse.json({ error: "Deal not found" }, { status: 404 });
  return NextResponse.json({ deal });
}
