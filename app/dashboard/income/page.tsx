import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { incomeEntries } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import { IncomeDashboard } from "@/src/income/components/IncomeDashboard";

export default async function IncomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const initialEntries = await db
    .select()
    .from(incomeEntries)
    .where(eq(incomeEntries.userId, user.id))
    .orderBy(desc(incomeEntries.date), desc(incomeEntries.createdAt));

  return <IncomeDashboard initialEntries={initialEntries} />;
}
