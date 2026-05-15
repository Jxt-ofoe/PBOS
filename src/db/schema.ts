import { relations, sql } from "drizzle-orm";
import { index, integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`current_timestamp`)
});

export const passwords = sqliteTable("passwords", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  hashedPassword: text("hashed_password").notNull()
});

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  sessionToken: text("session_token").notNull().unique(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: text("expires").notNull()
});


export const calendarPosts = sqliteTable(
  "calendar_posts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    ideaId: text("idea_id"),
    title: text("title").notNull(),
    content: text("content"),
    platform: text("platform", {
      enum: ["x", "linkedin", "instagram", "tiktok", "youtube", "newsletter", "blog", "other"]
    })
      .notNull()
      .default("other"),
    status: text("status", { enum: ["draft", "scheduled", "published", "archived"] })
      .notNull()
      .default("draft"),
    scheduledDate: text("scheduled_date").notNull(),
    scheduledTime: text("scheduled_time"),
    notes: text("notes"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`current_timestamp`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`current_timestamp`)
  },
  (table) => ({
    userDateIdx: index("calendar_posts_user_date_idx").on(table.userId, table.scheduledDate),
    userIdeaIdx: index("calendar_posts_user_idea_idx").on(table.userId, table.ideaId)
  })
);


export const deals = sqliteTable(
  "deals",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    company: text("company"),
    contactName: text("contact_name"),
    contactEmail: text("contact_email"),
    value: real("value").notNull().default(0),
    status: text("status", { enum: ["lead", "pitched", "negotiating", "paid"] })
      .notNull()
      .default("lead"),
    deadline: text("deadline"),
    notes: text("notes"),
    won: integer("won").notNull().default(0),
    lost: integer("lost").notNull().default(0),
    archived: integer("archived").notNull().default(0),
    createdAt: text("created_at")
      .notNull()
      .default(sql`current_timestamp`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`current_timestamp`)
  },
  (table) => ({
    userStatusIdx: index("deals_user_status_idx").on(table.userId, table.status),
    userDeadlineIdx: index("deals_user_deadline_idx").on(table.userId, table.deadline),
    userArchiveIdx: index("deals_user_archive_idx").on(table.userId, table.archived)
  })
);


export const incomeEntries = sqliteTable(
  "income_entries",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: real("amount").notNull(),
    sourceType: text("source_type", {
      enum: ["Brand Deal", "Affiliate", "Digital Product", "Subscription", "AdSense", "Other"]
    }).notNull(),
    date: text("date").notNull(),
    notes: text("notes"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`current_timestamp`)
  },
  (table) => ({
    userDateIdx: index("income_entries_user_date_idx").on(table.userId, table.date),
    userSourceIdx: index("income_entries_user_source_idx").on(table.userId, table.sourceType)
  })
);


export const analyticsEntries = sqliteTable(
  "analytics_entries",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    platform: text("platform", { enum: ["YouTube", "Instagram", "TikTok", "Newsletter", "X"] }).notNull(),
    weekOf: text("week_of").notNull(),
    followers: integer("followers").notNull().default(0),
    views: integer("views").notNull().default(0),
    engagementRate: real("engagement_rate").notNull().default(0),
    topPost: text("top_post"),
    notes: text("notes"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`current_timestamp`)
  },
  (table) => ({
    userWeekIdx: index("analytics_entries_user_week_idx").on(table.userId, table.weekOf),
    userPlatformIdx: index("analytics_entries_user_platform_idx").on(table.userId, table.platform),
    userPlatformWeekIdx: index("analytics_entries_user_platform_week_idx").on(table.userId, table.platform, table.weekOf)
  })
);

export const ideas = sqliteTable(
  "ideas",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    content: text("content"),
    status: text("status", { enum: ["raw", "developing", "ready", "published", "archived"] })
      .notNull()
      .default("raw"),
    tags: text("tags"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`current_timestamp`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`current_timestamp`)
  },
  (table) => ({
    userStatusIdx: index("ideas_user_status_idx").on(table.userId, table.status),
    userCreatedIdx: index("ideas_user_created_idx").on(table.userId, table.createdAt)
  })
);

export const usersRelations = relations(users, ({ one, many }) => ({
  password: one(passwords, {
    fields: [users.id],
    references: [passwords.userId]
  }),
  sessions: many(sessions),
  calendarPosts: many(calendarPosts),
  deals: many(deals),
  incomeEntries: many(incomeEntries),
  analyticsEntries: many(analyticsEntries),
  ideas: many(ideas)
}));

export const passwordsRelations = relations(passwords, ({ one }) => ({
  user: one(users, {
    fields: [passwords.userId],
    references: [users.id]
  })
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id]
  })
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Password = typeof passwords.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type CalendarPost = typeof calendarPosts.$inferSelect;
export type NewCalendarPost = typeof calendarPosts.$inferInsert;
export type Deal = typeof deals.$inferSelect;
export type NewDeal = typeof deals.$inferInsert;
export type IncomeEntry = typeof incomeEntries.$inferSelect;
export type NewIncomeEntry = typeof incomeEntries.$inferInsert;
export type AnalyticsEntry = typeof analyticsEntries.$inferSelect;
export type NewAnalyticsEntry = typeof analyticsEntries.$inferInsert;
export type Idea = typeof ideas.$inferSelect;
export type NewIdea = typeof ideas.$inferInsert;
