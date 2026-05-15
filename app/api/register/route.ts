import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db } from "@/src/db";
import { passwords, users } from "@/src/db/schema";

const BCRYPT_ROUNDS = 12;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").toLowerCase().trim();
    const password = String(body?.password ?? "");
    const confirmPassword = String(body?.confirmPassword ?? "");

    if (!name || !email || !password || !confirmPassword) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ error: "Passwords do not match" }, { status: 400 });
    }

    const [existingUser] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existingUser) {
      return NextResponse.json({ error: "Email already taken" }, { status: 409 });
    }

    const userId = crypto.randomUUID();
    const passwordId = crypto.randomUUID();
    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

    await db.transaction(async (tx) => {
      await tx.insert(users).values({
        id: userId,
        name,
        email
      });

      await tx.insert(passwords).values({
        id: passwordId,
        userId,
        hashedPassword
      });
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("REGISTER_ERROR", error);
    return NextResponse.json({ error: "Could not create account" }, { status: 500 });
  }
}
