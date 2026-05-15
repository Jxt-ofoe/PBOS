import { redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { deals } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import { DealsBoard } from "@/src/deals/components/DealsBoard";

export default async function DealsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const initialDeals = await db
    .select()
    .from(deals)
    .where(and(eq(deals.userId, user.id), eq(deals.archived, 0), eq(deals.lost, 0)))
    .orderBy(desc(deals.updatedAt));

  return <DealsBoard initialDeals={initialDeals} />;
}
