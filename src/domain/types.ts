export type Role = "user" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
  disabled?: boolean;
  metricCount?: number;
  tipCount?: number;
  planCount?: number;
};

export type BrandProfile = {
  userId: string;
  niche: string;
  smartGoal: string;
  audience: string;
  visualTheme: string;
  bio: string;
  platforms: string[];
  updatedAt: string;
  history: { at: string; note: string }[];
};

export type ContentPlan = {
  id: string;
  userId: string;
  platform: "Instagram" | "LinkedIn" | "Twitter";
  date: string;
  time: string;
  caption: string;
  hashtags: string;
  reminder: boolean;
  reminderFired?: boolean;
  createdAt: string;
};

export type PerformanceMetric = {
  id: string;
  userId: string;
  date: string;
  platform: string;
  likes: number;
  comments: number;
  shares: number;
  reach: number;
  followerChange: number;
  engagementRate: number;
};

export type AIRecommendation = {
  id: string;
  userId: string;
  createdAt: string;
  source: "local-engine" | "gemini";
  title: string;
  body: string;
  why?: string;
};

export type AppNotification = {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  kind: "reminder" | "due" | "goal" | "system" | "tip";
  planId?: string;
};

export type AuthLog = {
  id: string;
  email: string;
  at: string;
  ok: boolean;
  note: string;
};
