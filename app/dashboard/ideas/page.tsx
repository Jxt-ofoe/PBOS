import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { ideas } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";
import { IdeasVault } from "@/src/ideas/components/IdeasVault";

export default async function IdeasPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const initialIdeas = await db
    .select()
    .from(ideas)
    .where(eq(ideas.userId, user.id))
    .orderBy(desc(ideas.createdAt));

  return <IdeasVault initialIdeas={initialIdeas} />;
}
