import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { deals } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";

export async function PATCH(_request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [deal] = await db
    .update(deals)
    .set({ won: 1, lost: 0, archived: 0, status: "paid", updatedAt: new Date().toISOString() })
    .where(and(eq(deals.id, params.id), eq(deals.userId, user.id)))
    .returning();

  if (!deal) return NextResponse.json({ error: "Deal not found" }, { status: 404 });
  return NextResponse.json({ deal });
}
