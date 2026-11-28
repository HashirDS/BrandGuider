import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  aiReady,
  brandElementCount,
  engagementRate,
  fillBio,
  goalProgress,
  nextStep,
  parseGoalTarget,
  passwordOk,
  planError,
  platformLimit,
  validateMetrics,
  isPlanDue,
  goalMarksHit,
  localRecommendations,
} from "../src/domain/rules";
import { BrandProfile } from "../src/domain/types";

describe("unit: score and rules", () => {
  it("engagement rate uses likes + comments + shares over reach", () => {
    assert.equal(engagementRate(42, 11, 6, 980), 6.02);
    assert.equal(engagementRate(0, 0, 0, 0), 0);
  });

  it("rejects bad stats", () => {
    assert.ok(validateMetrics({ likes: -1, comments: 0, shares: 0, reach: 10, followerChange: 0 }).length);
    assert.ok(validateMetrics({ likes: 5, comments: 5, shares: 5, reach: 10, followerChange: 0 }).length);
    assert.equal(validateMetrics({ likes: 1, comments: 1, shares: 1, reach: 10, followerChange: 2 }).length, 0);
  });

  it("password needs letters, a number, and 8+ characters", () => {
    assert.equal(passwordOk("short"), false);
    assert.equal(passwordOk("User1234"), true);
  });

  it("Instagram 3 posts / LinkedIn 2 posts", () => {
    assert.equal(platformLimit("Instagram").posts, 3);
    assert.equal(platformLimit("LinkedIn").posts, 2);
    assert.equal(planError("LinkedIn", "hi", 2), "LinkedIn allows 2 planned posts per day.");
    assert.equal(planError("LinkedIn", "hi", 1), null);
  });

  it("goal number is read from simple English", () => {
    assert.equal(parseGoalTarget("Grow LinkedIn to 1,200 followers in 90 days"), 1200);
    assert.equal(goalProgress("Grow to 100 people", 25).pct, 25);
  });
});

const profile = (n: Partial<BrandProfile>): BrandProfile => ({
  userId: "u",
  niche: "",
  smartGoal: "",
  audience: "",
  visualTheme: "",
  bio: "",
  platforms: [],
  updatedAt: "",
  history: [],
  ...n,
});

describe("unit: brand gate", () => {
  it("tips wait for 3 brand fields", () => {
    const p = profile({ niche: "Software Career", smartGoal: "Grow to 1200", audience: "students" });
    assert.equal(brandElementCount(p), 3);
    assert.equal(aiReady(p), true);
    assert.equal(aiReady(profile({ niche: "x" })), false);
  });

  it("bio fill is simple English", () => {
    assert.equal(fillBio("I help {audience} with {niche}.", "design", "students"), "I help students with design.");
  });
});

describe("unit: reminders and growth tips", () => {
  it("a reminder is due when the clock is past the plan time", () => {
    const plan = { date: "2026-11-02", time: "08:00", reminder: true, reminderFired: false };
    assert.equal(isPlanDue(plan, new Date("2026-11-02T07:59:00")), false);
    assert.equal(isPlanDue(plan, new Date("2026-11-02T08:00:00")), true);
    assert.equal(isPlanDue({ ...plan, reminderFired: true }, new Date("2026-11-02T10:00:00")), false);
    assert.equal(isPlanDue({ ...plan, reminder: false }, new Date("2026-11-02T10:00:00")), false);
  });

  it("goal notices fire at 25 50 75 100", () => {
    assert.deepEqual(goalMarksHit(10, 30), [25]);
    assert.deepEqual(goalMarksHit(20, 80), [25, 50, 75]);
    assert.deepEqual(goalMarksHit(90, 100), [100]);
  });

  it("each tip says how it helps you grow", () => {
    const tips = localRecommendations(
      profile({ niche: "Software Career", smartGoal: "Grow to 1200", audience: "students", bio: "hi" }),
      6
    );
    assert.equal(tips.length, 4);
    assert.ok(tips.every((t) => t.why && t.why.length > 10));
  });
});
