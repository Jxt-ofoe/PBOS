import { desc, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { incomeEntries } from "@/src/db/schema";
import { getCurrentUser } from "@/src/lib/get-current-user";

function csvCell(value: unknown) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const entries = await db
    .select()
    .from(incomeEntries)
    .where(eq(incomeEntries.userId, user.id))
    .orderBy(desc(incomeEntries.date), desc(incomeEntries.createdAt));

  const header = ["id", "amount", "source_type", "date", "notes", "created_at"];
  const rows = entries.map((entry) => [entry.id, entry.amount, entry.sourceType, entry.date, entry.notes ?? "", entry.createdAt]);
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pbos-income-${new Date().toISOString().slice(0, 10)}.csv"`
    }
  });
}
