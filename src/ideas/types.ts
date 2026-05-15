export type IdeaStatus = "raw" | "developing" | "ready" | "published" | "archived";

export type Idea = {
  id: string;
  userId: string;
  title: string;
  content: string | null;
  status: IdeaStatus;
  tags: string | null;
  createdAt: string;
  updatedAt: string;
};

export type IdeaInput = {
  title: string;
  content?: string | null;
  status?: IdeaStatus;
  tags?: string | null;
};
