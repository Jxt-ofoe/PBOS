import { eq } from "drizzle-orm";
import { db } from "@/src/db";
import { sessions, users } from "@/src/db/schema";

export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

export async function createDatabaseSession(userId: string) {
  const sessionToken = crypto.randomUUID();
  const expires = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);

  await db.insert(sessions).values({
    id: crypto.randomUUID(),
    sessionToken,
    userId,
    expires: expires.toISOString()
  });

  return { sessionToken, expires };
}

export async function getDatabaseSession(sessionToken: string) {
  const [row] = await db
    .select({ session: sessions, user: users })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.sessionToken, sessionToken))
    .limit(1);

  if (!row) return null;

  if (new Date(row.session.expires).getTime() <= Date.now()) {
    await deleteDatabaseSession(sessionToken);
    return null;
  }

  return row;
}

export async function deleteDatabaseSession(sessionToken: string) {
  await db.delete(sessions).where(eq(sessions.sessionToken, sessionToken));
}
