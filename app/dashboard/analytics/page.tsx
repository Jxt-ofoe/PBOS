import { redirect } from "next/navigation";
import { and, desc, eq, gte } from "drizzle-orm";
import { db } from "@/src/db";
import { analyticsEntries } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import { sixMonthsAgoKey } from "@/src/analytics/utils";
import { AnalyticsHub } from "@/src/analytics/components/AnalyticsHub";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const initialEntries = await db
    .select()
    .from(analyticsEntries)
    .where(and(eq(analyticsEntries.userId, user.id), gte(analyticsEntries.weekOf, sixMonthsAgoKey())))
    .orderBy(desc(analyticsEntries.weekOf), analyticsEntries.platform);

  return <AnalyticsHub initialEntries={initialEntries} />;
}
