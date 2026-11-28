import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  aiReady,
  engagementRate,
  goalProgress,
  localRecommendations,
  nextStep,
  planError,
  validateMetrics,
} from "../src/domain/rules";
import { BrandProfile } from "../src/domain/types";

describe("integration: user path Brand → Plan → Stats → Tips", () => {
  it("blocks tips, then plan limit, then saves a score, then tips", () => {
    let brand: BrandProfile | null = null;
    assert.equal(nextStep(brand, 0, 0).includes("Your brand"), true);
    assert.equal(aiReady(brand), false);

    brand = {
      userId: "u1",
      niche: "Software Career",
      smartGoal: "Grow LinkedIn to 1,200 followers in 90 days",
      audience: "Students looking for their first job",
      visualTheme: "Midnight Gold",
      bio: "I help students with Software Career.",
      platforms: ["LinkedIn"],
      updatedAt: "2026-11-02",
      history: [{ at: "2026-11-02", note: "Profile updated" }],
    };
    assert.equal(aiReady(brand), true);
    assert.equal(nextStep(brand, 0, 0).includes("Plan"), true);

    assert.equal(planError("LinkedIn", "A caption", 0), null);
    assert.ok(planError("LinkedIn", "A caption", 2));
    assert.equal(nextStep(brand, 1, 0).includes("Stats"), true);

    const row = { likes: 42, comments: 11, shares: 6, reach: 980, followerChange: 18 };
    assert.equal(validateMetrics(row).length, 0);
    const er = engagementRate(row.likes, row.comments, row.shares, row.reach);
    assert.equal(er, 6.02);
    const progress = goalProgress(brand.smartGoal, row.followerChange);
    assert.equal(progress.target, 1200);
    assert.ok(progress.pct > 0);

    const tips = localRecommendations(brand, er);
    assert.equal(tips.length, 4);
    assert.equal(nextStep(brand, 1, 1).includes("Tips"), true);
  });
});
