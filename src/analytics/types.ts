export type AnalyticsPlatform = "YouTube" | "Instagram" | "TikTok" | "Newsletter" | "X";

export type AnalyticsEntry = {
  id: string;
  userId: string;
  platform: AnalyticsPlatform;
  weekOf: string;
  followers: number;
  views: number;
  engagementRate: number;
  topPost: string | null;
  notes: string | null;
  createdAt: string;
};

export type AnalyticsInput = {
  platform: AnalyticsPlatform;
  weekOf: string;
  followers?: number;
  views?: number;
  engagementRate?: number;
  topPost?: string | null;
  notes?: string | null;
};

export type AnalyticsSortField = "weekOf" | "platform" | "followers" | "views" | "engagementRate";
export type AnalyticsSortDirection = "asc" | "desc";
