export type CalendarPlatform = "x" | "linkedin" | "instagram" | "tiktok" | "youtube" | "newsletter" | "blog" | "other";
export type CalendarStatus = "draft" | "scheduled" | "published" | "archived";
export type CalendarView = "month" | "week";

export type CalendarPost = {
  id: string;
  userId: string;
  ideaId: string | null;
  title: string;
  content: string | null;
  platform: CalendarPlatform;
  status: CalendarStatus;
  scheduledDate: string;
  scheduledTime: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CalendarIdea = {
  id: string;
  title: string;
  content: string | null;
  status?: string | null;
  createdAt?: string | null;
};

export type CalendarPostInput = {
  ideaId?: string | null;
  title: string;
  content?: string | null;
  platform: CalendarPlatform;
  status: CalendarStatus;
  scheduledDate: string;
  scheduledTime?: string | null;
  notes?: string | null;
};
