import type { Adapter, AdapterSession, AdapterUser } from "next-auth/adapters";
import { eq } from "drizzle-orm";
import { db } from "@/src/db";
import { sessions, users } from "@/src/db/schema";

function toAdapterUser(user: typeof users.$inferSelect): AdapterUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: null,
    image: null
  };
}

function toAdapterSession(session: typeof sessions.$inferSelect): AdapterSession {
  return {
    sessionToken: session.sessionToken,
    userId: session.userId,
    expires: new Date(session.expires)
  };
}

export function PBOSDrizzleAdapter(): Adapter {
  return {
    async createUser(user) {
      const id = user.id ?? crypto.randomUUID();
      const [created] = await db
        .insert(users)
        .values({
          id,
          name: user.name ?? "",
          email: user.email ?? ""
        })
        .returning();
      return toAdapterUser(created);
    },

    async getUser(id) {
      const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
      return user ? toAdapterUser(user) : null;
    },

    async getUserByEmail(email) {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, email.toLowerCase().trim()))
        .limit(1);
      return user ? toAdapterUser(user) : null;
    },

    async getUserByAccount() {
      return null;
    },

    async updateUser(user) {
      if (!user.id) throw new Error("Cannot update user without id");
      const [updated] = await db
        .update(users)
        .set({
          ...(user.name !== undefined ? { name: user.name ?? "" } : {}),
          ...(user.email !== undefined ? { email: user.email ?? "" } : {})
        })
        .where(eq(users.id, user.id))
        .returning();
      return toAdapterUser(updated);
    },

    async deleteUser(id) {
      await db.delete(users).where(eq(users.id, id));
    },

    async linkAccount() {},
    async unlinkAccount() {},

    async createSession(session) {
      const [created] = await db
        .insert(sessions)
        .values({
          id: crypto.randomUUID(),
          sessionToken: session.sessionToken,
          userId: session.userId,
          expires: session.expires.toISOString()
        })
        .returning();
      return toAdapterSession(created);
    },

    async getSessionAndUser(sessionToken) {
      const [row] = await db
        .select({ session: sessions, user: users })
        .from(sessions)
        .innerJoin(users, eq(sessions.userId, users.id))
        .where(eq(sessions.sessionToken, sessionToken))
        .limit(1);

      if (!row) return null;
      if (new Date(row.session.expires).getTime() <= Date.now()) {
        await db.delete(sessions).where(eq(sessions.sessionToken, sessionToken));
        return null;
      }

      return {
        session: toAdapterSession(row.session),
        user: toAdapterUser(row.user)
      };
    },

    async updateSession(session) {
      const [updated] = await db
        .update(sessions)
        .set({
          ...(session.expires ? { expires: session.expires.toISOString() } : {}),
          ...(session.userId ? { userId: session.userId } : {})
        })
        .where(eq(sessions.sessionToken, session.sessionToken))
        .returning();
      return updated ? toAdapterSession(updated) : null;
    },

    async deleteSession(sessionToken) {
      await db.delete(sessions).where(eq(sessions.sessionToken, sessionToken));
    },

    async createVerificationToken() {
      throw new Error("Verification tokens are not used by PBOS credentials auth.");
    },
    async useVerificationToken() {
      return null;
    }
  };
}
