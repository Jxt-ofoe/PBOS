import { createClient } from "@libsql/client";
import bcrypt from "bcrypt";
import { randomUUID } from "crypto";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

await client.executeMultiple(`
CREATE TABLE IF NOT EXISTS users (id text primary key, name text not null, email text unique not null, created_at text default current_timestamp);
CREATE TABLE IF NOT EXISTS passwords (id text primary key, user_id text not null references users(id), hashed_password text not null);
CREATE TABLE IF NOT EXISTS sessions (id text primary key, session_token text unique not null, user_id text not null references users(id), expires text not null);
CREATE TABLE IF NOT EXISTS calendar_posts (id text primary key, user_id text not null references users(id), idea_id text, title text not null, content text, platform text not null default 'other', status text not null default 'draft', scheduled_date text not null, scheduled_time text, notes text, created_at text default current_timestamp, updated_at text default current_timestamp);
CREATE TABLE IF NOT EXISTS deals (id text primary key, user_id text not null references users(id), title text not null, company text, contact_name text, contact_email text, value real not null default 0, status text not null default 'lead', deadline text, notes text, won integer not null default 0, lost integer not null default 0, archived integer not null default 0, created_at text default current_timestamp, updated_at text default current_timestamp);
CREATE TABLE IF NOT EXISTS income_entries (id text primary key, user_id text not null references users(id), amount real not null, source_type text not null, date text not null, notes text, created_at text default current_timestamp);
CREATE TABLE IF NOT EXISTS analytics_entries (id text primary key, user_id text not null references users(id), platform text not null, week_of text not null, followers integer not null default 0, views integer not null default 0, engagement_rate real not null default 0, top_post text, notes text, created_at text default current_timestamp);
`);

const hashedPassword = await bcrypt.hash("Demo@1234", 12);
const userId = randomUUID();
const passwordId = randomUUID();

await client.batch([
  { sql: "DELETE FROM passwords WHERE user_id IN (SELECT id FROM users WHERE email = ?)", args: ["demo@pbos.com"] },
  { sql: "DELETE FROM users WHERE email = ?", args: ["demo@pbos.com"] },
  { sql: "INSERT INTO users (id, name, email) VALUES (?, ?, ?)", args: [userId, "Demo User", "demo@pbos.com"] },
  { sql: "INSERT INTO passwords (id, user_id, hashed_password) VALUES (?, ?, ?)", args: [passwordId, userId, hashedPassword] },
], "write");

console.log("Done. Login with: demo@pbos.com / Demo@1234");
