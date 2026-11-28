import { BrandProfile } from "./types";

export function engagementRate(likes: number, comments: number, shares: number, reach: number) {
  if (reach <= 0) return 0;
  return Number((((likes + comments + shares) / reach) * 100).toFixed(2));
}

export function validateMetrics(input: {
  likes: number;
  comments: number;
  shares: number;
  reach: number;
  followerChange: number;
}) {
  const errors: string[] = [];
  if ([input.likes, input.comments, input.shares, input.reach].some((n) => n < 0)) {
    errors.push("Values cannot be negative.");
  }
  if (input.reach <= 0) errors.push("Reach must be greater than 0.");
  const engaged = input.likes + input.comments + input.shares;
  if (input.reach < engaged) errors.push("Reach must be at least likes + comments + shares.");
  if (Math.abs(input.followerChange) > 100000) errors.push("Follower change looks unrealistic.");
  return errors;
}

export function brandElementCount(profile?: BrandProfile | null) {
  if (!profile) return 0;
  return [profile.niche, profile.smartGoal, profile.audience, profile.visualTheme, profile.bio].filter(
    (v) => v && v.trim().length > 1
  ).length;
}

export function aiReady(profile?: BrandProfile | null) {
  return brandElementCount(profile) >= 3;
}

export function passwordOk(password: string) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

export function platformLimit(platform: string) {
  if (platform === "Instagram") return { posts: 3, caption: 2200 };
  if (platform === "LinkedIn") return { posts: 2, caption: 3000 };
  return { posts: 5, caption: 280 };
}

export const NICHES = [
  "Student / Academic",
  "Freelance Design",
  "Software Career",
  "Content Creator",
  "Business / Startup",
  "Education & Coaching",
];

export const THEMES = ["Midnight Gold", "Clean Ivory", "Teal Studio", "Bold Contrast"];

export const BIO_TEMPLATES = [
  "I help {audience} with {niche}.",
  "I share simple {niche} tips for {audience}.",
  "{niche}, made easy for {audience}.",
];

export function fillBio(template: string, niche: string, audience: string) {
  return template.replace("{niche}", niche || "your field").replace("{audience}", audience || "your people");
}

export function parseGoalTarget(goal: string) {
  const m = (goal || "").replace(/,/g, "").match(/(\d{2,})/);
  return m ? Number(m[1]) : 0;
}

export function goalProgress(goal: string, followerChangeSum: number) {
  const target = parseGoalTarget(goal);
  if (!target) return { target: 0, current: followerChangeSum, pct: 0 };
  const pct = Math.max(0, Math.min(100, Number(((followerChangeSum / target) * 100).toFixed(1))));
  return { target, current: followerChangeSum, pct };
}

export function planError(platform: string, caption: string, sameDayCount: number) {
  const limit = platformLimit(platform);
  if (caption.length > limit.caption) return `${platform} captions can be ${limit.caption} letters at most.`;
  if (sameDayCount >= limit.posts) return `${platform} allows ${limit.posts} planned posts per day.`;
  return null;
}

export function nextStep(profile?: BrandProfile | null, planCount = 0, metricCount = 0) {
  if (!profile || brandElementCount(profile) < 3) return "Open Your brand. Add what you do, one goal, and who you help.";
  if (planCount === 0) return "Open Plan. Write a caption and pick a day.";
  if (metricCount === 0) return "Open Stats. Type likes, comments, and reach from the post.";
  return "Open Tips to see simple advice from your brand and numbers.";
}

export function planDateTime(date: string, time: string) {
  const t = /^\d{1,2}:\d{2}$/.test(time || "") ? time : "00:00";
  const padded = t.length === 4 ? `0${t}` : t;
  return new Date(`${date}T${padded}:00`);
}

export function isPlanDue(
  plan: { date: string; time: string; reminder?: boolean; reminderFired?: boolean },
  now = new Date()
) {
  if (!plan.reminder || plan.reminderFired) return false;
  const when = planDateTime(plan.date, plan.time);
  if (Number.isNaN(when.getTime())) return false;
  return when.getTime() <= now.getTime();
}

export function goalMarksHit(prevPct: number, nextPct: number) {
  return [25, 50, 75, 100].filter((m) => prevPct < m && nextPct >= m);
}

export const WHY_THIS_APP = {
  title: "Why this app exists",
  lead: "Instagram shows likes. ChatGPT writes text. Other apps try to post for you. Students still get lost: who am I, what do I post next, and did it help my goal?",
  unique:
    "Brand Guider is the only piece that joins four things on one phone: your brand, your plan, the real likes you type, and the next small step toward a number (like 1,200 followers).",
  advanced:
    "The special part is goal-tied tips. After three brand fields, advice is built from YOUR niche, YOUR goal, and YOUR last score ((likes + comments + shares) ÷ reach × 100) — not a random caption.",
};

export const GROWTH_HELP = [
  {
    title: "Clear brand",
    body: "People remember you when your niche, goal, and bio say the same simple thing.",
    why: "A clear brand makes the right people follow you, not random people.",
  },
  {
    title: "Steady posts",
    body: "Plan a few posts and get a reminder at the right time. Do not post too many in one day.",
    why: "Showing up on the same days trains people to look for you.",
  },
  {
    title: "Learn from numbers",
    body: "Type likes and reach. Tips then tell you if a post worked.",
    why: "You grow faster when you repeat the posts that get comments, not guesses.",
  },
  {
    title: "Stay on your goal",
    body: "Tips point you back to your follower or score goal each week.",
    why: "A number in the goal stops you from posting with no aim.",
  },
];

export function localRecommendations(profile: BrandProfile, latestEr: number) {
  const who = profile.audience || "your people";
  const niche = profile.niche || "your work";
  return [
    {
      title: "How often to post",
      body: `Keep Instagram to 3 posts a day and LinkedIn to 2. Write for ${who} about ${niche}.`,
      why: "Too many posts in one day looks like spam. A steady plan helps people trust you.",
    },
    {
      title: "Make your bio work",
      body: profile.bio
        ? `Lead with how you help ${who}, then name ${niche}.`
        : "Add a short bio so people know why they should follow you.",
      why: "A clear bio turns a visitor into a follower.",
    },
    {
      title: "Grow from your last score",
      body:
        latestEr < 3
          ? `Your last score is ${latestEr}%. Start with one question, then reply to every comment.`
          : `Your last score is ${latestEr}%. Make the next post in the same style.`,
      why: "Comments and replies raise your score more than posting a new photo every hour.",
    },
    {
      title: "Walk toward your goal",
      body: profile.smartGoal
        ? `This week, one post should serve this goal: ${profile.smartGoal}`
        : "Write a goal with a number, like 1,200 followers in 90 days.",
      why: "Each post should pull you closer to that number, not just fill the calendar.",
    },
  ];
}
