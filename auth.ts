import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { decode as defaultDecode, encode as defaultEncode } from "next-auth/jwt";
import { db } from "@/src/db";
import { passwords, users } from "@/src/db/schema";
import { PBOSDrizzleAdapter } from "@/src/auth/pbos-adapter";
import {
  createDatabaseSession,
  deleteDatabaseSession,
  getDatabaseSession,
  SESSION_MAX_AGE_SECONDS
} from "@/src/auth/session-store";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PBOSDrizzleAdapter(),
  trustHost: true,
  pages: {
    signIn: "/login",
    error: "/auth/error"
  },
  providers: [
    Credentials({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").toLowerCase().trim();
        const password = String(credentials?.password ?? "");

        if (!email || !password) return null;

        const [row] = await db
          .select({
            id: users.id,
            name: users.name,
            email: users.email,
            hashedPassword: passwords.hashedPassword
          })
          .from(users)
          .innerJoin(passwords, eq(passwords.userId, users.id))
          .where(eq(users.email, email))
          .limit(1);

        if (!row?.hashedPassword) return null;

        // Critical bug fix: compare against passwords.hashed_password, not users.id/email/input password.
        const isValid = await bcrypt.compare(password, row.hashedPassword);
        if (!isValid) return null;

        return {
          id: row.id,
          name: row.name,
          email: row.email
        };
      }
    })
  ],
  session: {
    // Auth.js currently requires the credentials provider to use the JWT code path.
    // We bridge that path to Turso by storing the cookie value as a DB session_token.
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS
  },
  jwt: {
    async encode(params) {
      const token = params.token as (typeof params.token & {
        credentials?: boolean;
        sessionToken?: string;
      }) | undefined;

      // Preserve an existing Turso-backed session token across refreshes.
      if (token?.sessionToken) return token.sessionToken;

      // First credentials sign-in: create a real Turso session and put its token in the Auth.js cookie.
      if (token?.credentials && token.sub) {
        const session = await createDatabaseSession(token.sub);
        return session.sessionToken;
      }

      return defaultEncode(params);
    },
    async decode(params) {
      if (!params.token) return null;

      const dbSession = await getDatabaseSession(params.token);
      if (dbSession) {
        return {
          sub: dbSession.user.id,
          name: dbSession.user.name,
          email: dbSession.user.email,
          sessionToken: params.token,
          exp: Math.floor(new Date(dbSession.session.expires).getTime() / 1000)
        };
      }

      return defaultDecode(params);
    }
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (account?.provider === "credentials") {
        token.credentials = true;
      }

      if (user?.id) token.sub = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    }
  },
  events: {
    async signOut(message) {
      if ("token" in message && message.token?.sessionToken) {
        await deleteDatabaseSession(String(message.token.sessionToken));
      }
    }
  }
});
