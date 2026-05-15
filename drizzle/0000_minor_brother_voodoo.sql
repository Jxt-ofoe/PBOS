CREATE TABLE `analytics_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`platform` text NOT NULL,
	`week_of` text NOT NULL,
	`followers` integer DEFAULT 0 NOT NULL,
	`views` integer DEFAULT 0 NOT NULL,
	`engagement_rate` real DEFAULT 0 NOT NULL,
	`top_post` text,
	`notes` text,
	`created_at` text DEFAULT current_timestamp NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `analytics_entries_user_week_idx` ON `analytics_entries` (`user_id`,`week_of`);--> statement-breakpoint
CREATE INDEX `analytics_entries_user_platform_idx` ON `analytics_entries` (`user_id`,`platform`);--> statement-breakpoint
CREATE INDEX `analytics_entries_user_platform_week_idx` ON `analytics_entries` (`user_id`,`platform`,`week_of`);--> statement-breakpoint
CREATE TABLE `calendar_posts` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`idea_id` text,
	`title` text NOT NULL,
	`content` text,
	`platform` text DEFAULT 'other' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`scheduled_date` text NOT NULL,
	`scheduled_time` text,
	`notes` text,
	`created_at` text DEFAULT current_timestamp NOT NULL,
	`updated_at` text DEFAULT current_timestamp NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `calendar_posts_user_date_idx` ON `calendar_posts` (`user_id`,`scheduled_date`);--> statement-breakpoint
CREATE INDEX `calendar_posts_user_idea_idx` ON `calendar_posts` (`user_id`,`idea_id`);--> statement-breakpoint
CREATE TABLE `deals` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`title` text NOT NULL,
	`company` text,
	`contact_name` text,
	`contact_email` text,
	`value` real DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'lead' NOT NULL,
	`deadline` text,
	`notes` text,
	`won` integer DEFAULT 0 NOT NULL,
	`lost` integer DEFAULT 0 NOT NULL,
	`archived` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT current_timestamp NOT NULL,
	`updated_at` text DEFAULT current_timestamp NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `deals_user_status_idx` ON `deals` (`user_id`,`status`);--> statement-breakpoint
CREATE INDEX `deals_user_deadline_idx` ON `deals` (`user_id`,`deadline`);--> statement-breakpoint
CREATE INDEX `deals_user_archive_idx` ON `deals` (`user_id`,`archived`);--> statement-breakpoint
CREATE TABLE `income_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`amount` real NOT NULL,
	`source_type` text NOT NULL,
	`date` text NOT NULL,
	`notes` text,
	`created_at` text DEFAULT current_timestamp NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `income_entries_user_date_idx` ON `income_entries` (`user_id`,`date`);--> statement-breakpoint
CREATE INDEX `income_entries_user_source_idx` ON `income_entries` (`user_id`,`source_type`);--> statement-breakpoint
CREATE TABLE `passwords` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`hashed_password` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`session_token` text NOT NULL,
	`user_id` text NOT NULL,
	`expires` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_session_token_unique` ON `sessions` (`session_token`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`created_at` text DEFAULT current_timestamp NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);