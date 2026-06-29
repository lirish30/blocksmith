import { describe, expect, it } from "vitest";
import {
  canUseFeature,
  createUpgradeRedirect,
  getPlanLimits,
  initialMembershipForSignup,
  recordGenerationUsage,
  summarizePlanUsage
} from "./index";

describe("initialMembershipForSignup", () => {
  it("creates the first team membership with owner role", () => {
    expect(initialMembershipForSignup("user_1", "team_1")).toEqual({
      userId: "user_1",
      teamId: "team_1",
      role: "owner"
    });
  });
});

describe("billing and usage limits", () => {
  it("summarizes plan usage across generations, projects, seats, and cost", () => {
    const summary = summarizePlanUsage({
      plan: "solo",
      usageCounters: [
        { metric: "generations", used: 42, limit: 100 },
        { metric: "projects", used: 3, limit: 5 },
        { metric: "seats", used: 1, limit: 1 }
      ],
      generationJobs: [{ costCents: 140 }, { costCents: 60 }]
    });

    expect(summary).toMatchObject({
      plan: "solo",
      totalCostCents: 200,
      generations: { used: 42, limit: 100, remaining: 58 },
      projects: { used: 3, limit: 5, remaining: 2 },
      seats: { used: 1, limit: 1, remaining: 0 }
    });
  });

  it("enforces out-of-credits, project caps, seat caps, and gated features", () => {
    const freeUsage = summarizePlanUsage({
      plan: "free",
      usageCounters: [
        { metric: "generations", used: 10, limit: 10 },
        { metric: "projects", used: 1, limit: 1 },
        { metric: "seats", used: 1, limit: 1 }
      ],
      generationJobs: []
    });

    expect(canUseFeature(freeUsage, "generation")).toEqual({
      allowed: false,
      reason: "out_of_credits",
      upgradeHref: "/app/billing?reason=out_of_credits&feature=generation"
    });
    expect(canUseFeature(freeUsage, "project")).toEqual({
      allowed: false,
      reason: "project_cap",
      upgradeHref: "/app/billing?reason=project_cap&feature=project"
    });
    expect(canUseFeature(freeUsage, "team_brand")).toEqual({
      allowed: false,
      reason: "gated_feature",
      upgradeHref: "/app/billing?reason=gated_feature&feature=team_brand"
    });
  });

  it("increments generation usage with job cost", () => {
    expect(
      recordGenerationUsage({
        metric: "generations",
        used: 4,
        limit: 10,
        costCents: 120
      })
    ).toEqual({
      metric: "generations",
      used: 5,
      limit: 10,
      costCents: 120
    });
  });

  it("exposes Stripe checkout and portal destinations for paid plans", () => {
    expect(getPlanLimits("agency").stripeLookupKey).toBe(
      "blocksmith_agency_monthly"
    );
    expect(createUpgradeRedirect("pro")).toEqual({
      href: "/api/stripe/checkout?plan=pro",
      label: "Upgrade to Pro"
    });
  });
});
