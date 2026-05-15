# PBOS Auth Foundation

Simple email/password authentication for PBOS using Next.js 14 App Router, Auth.js v5, Turso/libSQL, Drizzle ORM, bcrypt, and Tailwind CSS.

## Important Auth.js note

Auth.js/NextAuth v5 does not officially support the built-in Credentials provider with the literal `session.strategy = "database"` code path. To keep the PBOS requirement that every session is stored in Turso, this project uses Auth.js credentials sign-in with the JWT code path and overrides JWT encode/decode so the cookie value is a Turso `sessions.session_token`.

Result:

- Credentials provider only.
- No social providers.
- Passwords are bcrypt hashes only.
- Every active login has a row in Turso `sessions`.
- `session.user.id` works through `auth()` and `getCurrentUser()`.

## Files

- `src/db/schema.ts` — Drizzle schema for `users`, `passwords`, `sessions`
- `src/db/index.ts` — Turso/libSQL Drizzle client
- `src/auth/pbos-adapter.ts` — minimal Auth.js adapter mapped to the required PBOS table names
- `src/auth/session-store.ts` — session create/read/delete helpers
- `auth.ts` — Auth.js v5 credentials config
- `middleware.ts` — route protection/redirects
- `src/lib/get-current-user.ts` — cached current user helper
- `app/login/page.tsx` + `app/login/login-form.tsx` — styled login
- `app/register/page.tsx` — styled registration with auto-login
- `app/auth/error/page.tsx` — friendly auth error page
- `app/api/register/route.ts` — registration endpoint
- `app/api/auth/[...nextauth]/route.ts` — Auth.js route handler
- `.env.example` — required env vars

## Setup

### 1. Install dependencies

```bash
npm install
```

Package versions are pinned in `package.json`. Do not upgrade `next-auth` or `drizzle-orm` without checking breaking changes first.

### 2. Create a Turso database

```bash
turso auth login
turso db create pbos
```

Get the database URL:

```bash
turso db show pbos --url
```

Create an auth token:

```bash
turso db tokens create pbos
```

### 3. Create `.env.local`

```bash
cp .env.example .env.local
```

Fill it in:

```env
TURSO_DATABASE_URL=libsql://your-database-your-org.turso.io
TURSO_AUTH_TOKEN=your_turso_auth_token
AUTH_SECRET=your_generated_secret
NEXTAUTH_URL=http://localhost:3000
```

Generate `AUTH_SECRET`:

```bash
openssl rand -base64 32
```

Production note: `AUTH_SECRET` must stay consistent between deploys or sessions will break.

### 4. Generate and run Drizzle migrations

```bash
npm run db:generate
npm run db:migrate
```

Optional verification:

```bash
turso db shell pbos
.tables
.schema users
.schema passwords
.schema sessions
```

Expected tables:

```sql
users(id text primary key, name text not null, email text unique not null, created_at text default current_timestamp)
passwords(id text primary key, user_id text not null references users(id), hashed_password text not null)
sessions(id text primary key, session_token text unique not null, user_id text not null references users(id), expires text not null)
```

### 5. Run locally

```bash
npm run dev
```

Open `http://localhost:3000/register`.

## Using `getCurrentUser()`

Server component:

```ts
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/src/lib/get-current-user";

export default async function Page() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <div>{user.id}</div>;
}
```

API route:

```ts
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/src/lib/get-current-user";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({ user });
}
```

For performance, call `getCurrentUser()` once per page render and pass the `user.id` down into module functions/queries.

## Maintenance mode bug fixes

### 1. Login returns wrong credentials despite correct password

Check:

- `app/api/register/route.ts` hashes with `bcrypt.hash(password, 12)`.
- `auth.ts` compares the submitted password to `passwords.hashed_password`:

```ts
await bcrypt.compare(password, row.hashedPassword)
```

Debug SQL:

```bash
turso db shell pbos "select users.email, passwords.hashed_password from users join passwords on passwords.user_id = users.id;"
```

If `hashed_password` is empty or the row is missing, registration did not insert the password row.

### 2. Session does not persist after refresh

Check:

- `AUTH_SECRET` is set and unchanged.
- `NEXTAUTH_URL` matches the current URL, for example `http://localhost:3000` locally and `https://your-domain.com` in production.
- `sessions` exists and a row is created after login:

```bash
turso db shell pbos "select session_token, user_id, expires from sessions order by expires desc limit 5;"
```

The cookie should be `authjs.session-token` locally or `__Secure-authjs.session-token` over HTTPS.

### 3. Register does not save user to Turso

Check env vars and migrations:

```bash
npm run db:migrate
turso db shell pbos ".schema users"
turso db shell pbos ".schema passwords"
```

Verify the `passwords.user_id` foreign key references `users.id` and that both inserts run in `app/api/register/route.ts`.

### 4. Middleware does not redirect correctly

Check:

- `middleware.ts` matcher includes `/dashboard/:path*`, `/login`, `/register`.
- The session cookie exists.
- The token in the cookie exists in the `sessions` table and is not expired.

Local test commands:

```bash
curl -I http://localhost:3000/dashboard
curl -I http://localhost:3000/login
```

Unauthenticated `/dashboard` should redirect to `/login`.

### 5. `getCurrentUser()` returns null in API routes

Check:

- The API request includes cookies. Browser fetches should use same-origin requests or `credentials: "include"` when needed.
- You imported from `@/src/lib/get-current-user`.
- You call it once and reuse the result.

Example client fetch:

```ts
await fetch("/api/your-route", { credentials: "include" })
```

## Exact package-fix commands

If dependencies are missing, install the pinned versions used by this foundation:

```bash
npm install next@14.2.15 react@18.3.1 react-dom@18.3.1 next-auth@5.0.0-beta.25 @libsql/client@0.14.0 drizzle-orm@0.36.4 bcrypt@5.1.1
npm install -D typescript@5.6.3 drizzle-kit@0.27.2 tailwindcss@3.4.14 postcss@8.4.47 autoprefixer@10.4.20 eslint@8.57.1 eslint-config-next@14.2.15 @types/node@22.7.5 @types/react@18.3.11 @types/react-dom@18.3.0 @types/bcrypt@5.0.2
```

Do not run broad upgrade commands like `npm update next-auth drizzle-orm` without reading their changelogs and testing migrations/auth flows.


## Content Calendar module

The calendar module adds only one Drizzle table: `calendar_posts`.

Routes/pages:

- `/dashboard/calendar` — monthly/weekly content calendar
- `/api/calendar` — `GET` visible date range and `POST` create post
- `/api/calendar/[id]` — `PATCH` edit/status change and `DELETE` post
- `/api/calendar/[id]/move` — debounced drag/drop date update

State/UI:

- Zustand store: `src/calendar/store.ts`
- Optimistic drag, status change, edit, and delete with rollback on API failure
- Mobile toggleable Idea Vault side panel
- Detail modal is lazy-loaded
- Calendar grid rendering is memoized
- API fetches only the current visible month/week via `start` and `end`

Security rules enforced:

- Every calendar API route calls `getCurrentUser()` first.
- Every read/write filters by `calendar_posts.user_id = currentUser.id`.
- `DELETE`, `PATCH`, and `move` cannot touch another user's post because `id` and `user_id` are both checked.
- If `ideaId` is provided, the API verifies `ideas.id` belongs to the same `user_id` before linking.

Note: the current foundation does not include the Idea Vault schema. The calendar side panel reads from an existing `ideas` table if Module 2 has created one with `id`, `title`, `content`, `status`, `created_at`, and `user_id`. If that table is not installed yet, the side panel safely shows an empty state.

### Calendar migration command

After setting `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`, run:

```bash
npm install
npm run db:generate
npm run db:migrate
```

Or, if dependencies are already installed and only the calendar table was added:

```bash
npm run db:generate -- --name add_calendar_posts
npm run db:migrate
```

Verify in Turso:

```bash
turso db shell pbos ".schema calendar_posts"
```

### Calendar maintenance notes

1. Drag/drop not updating Turso: check `/api/calendar/[id]/move` receives `scheduledDate` as `YYYY-MM-DD` and that the row belongs to the current `user_id`.
2. Ideas not appearing: confirm the Idea Vault table is named `ideas` and has `user_id`; the side panel only shows ideas owned by the signed-in user.
3. Platform colors: update `src/calendar/platforms.ts`; every platform enum value must have a matching style key.
4. Modal not saving fields: the modal submits through `updatePost()` to `PATCH /api/calendar/[id]`; `updated_at` is set on every patch.
5. Month/week not switching: `CalendarToolbar` updates the Zustand `view`; `CalendarShell` refetches on `view` or `anchorDate` change.
6. `getCurrentUser()` null in APIs: confirm cookies are sent and the Auth.js/Turso session has not expired.
7. Optimistic rollback: rollback snapshots are held in `src/calendar/store.ts` before each update/delete/move.
8. Dragged card snapping back: the UI updates before the debounced API write; if it snaps back, the API returned an error and rollback was intentional.

Dependency rule: Zustand is the only added package for this module.

```bash
npm install zustand@5.0.1
```

Do not upgrade Auth.js, Drizzle, or drag/drop libraries unnecessarily. This module uses native HTML drag/drop; if browser drag/drop breaks, use the modal date picker as the temporary fallback.

## Deal Pipeline module

The deal pipeline module adds only one Drizzle table: `deals`.

Routes/pages:

- `/dashboard/deals` — server component fetches current-user initial deals and passes them to the client board
- `/api/deals` — `GET` active deals and `POST` create deal
- `/api/deals/[id]` — `PATCH` edit deal and `DELETE` hard-delete deal
- `/api/deals/[id]/move` — drag/drop status update; updates the `status` field only
- `/api/deals/[id]/won` — marks deal won, visible in Paid column with crown badge
- `/api/deals/[id]/lost` — marks deal lost and archived so it leaves the active pipeline

State/UI:

- Zustand store: `src/deals/store.ts`
- Native HTML drag/drop kanban
- Status dropdown fallback on every card
- Optimistic drag, won/lost, edit, and delete with rollback on API failure
- Memoized pipeline value calculation
- Memoized per-column grouping
- Lazy-loaded deal modal
- Column virtualization when a column exceeds 20 deals

Security rules enforced:

- Every deal API route calls `getCurrentUser()` before querying.
- Every read/write filters by both `deals.id` and `deals.user_id` when applicable.
- `/api/deals` only returns non-archived deals for the current user.
- Lost deals are archived and removed from the active pipeline.
- Pipeline value excludes lost and archived deals.

### Deals migration command

After setting `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`, run:

```bash
npm run db:generate -- --name add_deals
npm run db:migrate
```

Verify in Turso:

```bash
turso db shell pbos ".schema deals"
```

Database checks:

- `value` uses SQLite `real`.
- `won`, `lost`, and `archived` use SQLite `integer` flags.
- `deadline` is validated as `YYYY-MM-DD`.
- `status` must be one of `lead`, `pitched`, `negotiating`, `paid`.

### Deals maintenance notes

1. Drag/drop not updating Turso: check `PATCH /api/deals/[id]/move` receives a valid `status` and that the deal belongs to `currentUser.id`.
2. Pipeline value wrong: verify `src/deals/utils.ts` filters out `lost` and `archived` before summing `value`.
3. Overdue highlight missing: `deadline` must be `YYYY-MM-DD`; won/lost/archived deals are intentionally not marked overdue.
4. Won/Lost not persisting: check `/api/deals/[id]/won` and `/api/deals/[id]/lost`; both filter by `id` and `user_id`.
5. Filter not narrowing: filtering is memoized in `src/deals/components/DealsBoard.tsx` across title, company, contact, email, and notes.
6. `getCurrentUser()` null in APIs: confirm the request includes cookies and the Turso-backed Auth.js session has not expired.
7. Optimistic rollback: rollback snapshots are held in `src/deals/store.ts` before each mutation.
8. Column count not updating after drag: counts come from memoized grouped state and update when the optimistic status changes.

Dependency rule: no new drag/drop package was added. If native drag/drop breaks in a browser, use the card status dropdown as the temporary fallback. Do not upgrade packages unnecessarily.

## Income Dashboard module

The Income Dashboard module adds one Drizzle table: `income_entries`.

Routes/pages:

- `/dashboard/income` — server component fetches current-user initial income entries and passes them to the client dashboard
- `/api/income` — `GET` all current-user entries and `POST` create entry
- `/api/income/[id]` — `PATCH` update entry and `DELETE` entry
- `/api/income/export` — exports current-user entries as CSV

State/UI:

- Zustand store: `src/income/store.ts`
- Summary cards for this month, this year, MoM growth, and best source
- Recharts bar chart for the last 12 months
- Recharts donut chart for source breakdown
- Sortable income table by date or amount
- CSV export button
- Recharts is lazy loaded to reduce the initial dashboard payload
- All chart/summary/table calculations are memoized in client components

Security rules enforced:

- Every income API route calls `getCurrentUser()` before querying.
- Every SELECT filters by `income_entries.user_id = currentUser.id`.
- PATCH and DELETE filter by both `income_entries.id` and `income_entries.user_id`.
- `/dashboard/income` redirects to `/login` if `getCurrentUser()` is null.

### Income migration command

After setting `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`, run:

```bash
npm install
npm run db:generate -- --name add_income_entries
npm run db:migrate
```

Verify in Turso:

```bash
turso db shell pbos ".schema income_entries"
```

Expected database details:

- `amount` is `real`, not integer.
- `date` is stored as `YYYY-MM-DD`.
- `source_type` must be one of `Brand Deal`, `Affiliate`, `Digital Product`, `Subscription`, `AdSense`, `Other`.
- All API reads and writes are scoped to `user_id`.

### Income dependency command

The module adds Recharts and Lucide React only:

```bash
npm install recharts@2.13.3 lucide-react@0.468.0
```

Do not upgrade Auth.js, Drizzle, Recharts, or Zustand unnecessarily. If Recharts breaks, use a Chart.js component as a temporary fallback after testing compatibility.

### Income maintenance notes

1. Monthly total calculating wrong: check `src/income/utils.ts`; totals use `entry.date.slice(0, 7)` and sum numeric `amount` values.
2. Bar chart not showing all 12 months: `getLast12Months()` always generates 12 month buckets, even if revenue is zero.
3. Donut chart not updating after new entry: Zustand updates `entries`; `IncomeCharts` recomputes breakdown with `useMemo([entries])`.
4. CSV missing/corrupted rows: `/api/income/export` escapes quotes and wraps every cell in quotes.
5. MoM percentage showing NaN: previous-month zero is handled explicitly and non-finite growth falls back to `0`.
6. Auth session null in APIs: confirm cookies are included, the Turso-backed Auth.js session has not expired, `AUTH_SECRET` is stable, and `NEXTAUTH_URL` matches the deployment URL.

## Analytics Hub module

The Analytics Hub module adds one Drizzle table: `analytics_entries`.

Routes/pages:

- `/dashboard/analytics` — server component fetches the current user's last 6 months of analytics entries and passes them to the client hub
- `/api/analytics` — `GET` current-user entries since a date and `POST` create weekly entry
- `/api/analytics/[id]` — `PATCH` update entry and `DELETE` entry

State/UI:

- Zustand store: `src/analytics/store.ts`
- Weekly stats form for YouTube, Instagram, TikTok, Newsletter, and X
- Platform overview cards with current followers, weekly follower change, engagement rate, and views
- Best performing platform card, calculated from latest engagement rate and views
- Recharts follower growth line chart with platform show/hide toggle
- Recharts engagement trend line chart
- Historical entries table with sorting, edit, and delete
- Recharts is lazy loaded to reduce initial page load
- Chart, overview, best platform, and table calculations are memoized
- Platform toggle is debounced to reduce chart flicker

Security rules enforced:

- Every analytics API route calls `getCurrentUser()` before querying.
- Every SELECT filters by `analytics_entries.user_id = currentUser.id`.
- PATCH and DELETE filter by both `analytics_entries.id` and `analytics_entries.user_id`.
- `/dashboard/analytics` redirects to `/login` if `getCurrentUser()` is null.

### Analytics migration command

After setting `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`, run:

```bash
npm run db:generate -- --name add_analytics_entries
npm run db:migrate
```

Verify in Turso:

```bash
turso db shell pbos ".schema analytics_entries"
```

Expected database details:

- `week_of` is stored as `YYYY-MM-DD`.
- `followers` and `views` are integer fields.
- `engagement_rate` is `real`, not integer.
- `platform` must exactly match one of `YouTube`, `Instagram`, `TikTok`, `Newsletter`, `X`.
- All API reads and writes are scoped to `user_id`.

### Analytics maintenance notes

1. Platform toggle not showing/hiding lines: check `src/analytics/store.ts` `visiblePlatforms` and `src/analytics/components/AnalyticsCharts.tsx` conditional `<Line>` rendering.
2. Follower change wrong: `buildPlatformOverview()` compares the latest platform row to the previous row for the same platform sorted by `week_of`.
3. Best platform wrong: `bestPerformingPlatform()` sorts latest platform overviews by engagement rate, then views as a tie-breaker.
4. Weekly entry wrong date: the form sends `weekOf` directly from the date picker and API validates `YYYY-MM-DD` before storing.
5. Historical table sorting wrong: `AnalyticsHub` sorts strings for `weekOf`/`platform` and numeric values for followers/views/engagement.
6. Auth session null in APIs: confirm cookies are included, the Turso-backed Auth.js session is not expired, `AUTH_SECRET` is stable, and `NEXTAUTH_URL` matches the deployment URL.

Dependency rule: no new dependency was needed for Module 5 because Recharts, Zustand, and Lucide React are already installed by previous modules. If a Recharts line chart breaks, use an area chart fallback after testing compatibility. Do not upgrade packages unnecessarily.
