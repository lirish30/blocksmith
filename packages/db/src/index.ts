import type { TeamRole } from "@blocksmith/types";

export { db } from "./client";

export type BillingPlan = "free" | "solo" | "pro" | "agency";
export type UsageMetric = "generations" | "projects" | "seats";
export type MeteredFeature =
  | "generation"
  | "project"
  | "seat"
  | "figma_import"
  | "github_export"
  | "team_brand"
  | "white_label_preview";
export type GateReason =
  | "out_of_credits"
  | "project_cap"
  | "seat_cap"
  | "gated_feature";

export interface PlanLimits {
  plan: BillingPlan;
  label: string;
  priceMonthlyCents: number;
  generationLimit: number;
  projectLimit: number;
  seatLimit: number;
  featureGates: MeteredFeature[];
  stripeLookupKey?: string;
}

export interface UsageCounterInput {
  metric: UsageMetric;
  used: number;
  limit?: number | null;
  costCents?: number;
}

export interface GenerationCostInput {
  costCents: number;
}

export interface UsageBucket {
  used: number;
  limit: number;
  remaining: number;
  percent: number;
}

export interface PlanUsageSummary {
  plan: BillingPlan;
  planLabel: string;
  totalCostCents: number;
  generations: UsageBucket;
  projects: UsageBucket;
  seats: UsageBucket;
  featureGates: MeteredFeature[];
}

export interface PlanUsageInput {
  plan: BillingPlan;
  usageCounters: UsageCounterInput[];
  generationJobs: GenerationCostInput[];
}

const PLAN_LIMITS: Record<BillingPlan, PlanLimits> = {
  free: {
    plan: "free",
    label: "Free",
    priceMonthlyCents: 0,
    generationLimit: 10,
    projectLimit: 1,
    seatLimit: 1,
    featureGates: ["generation", "project"],
    stripeLookupKey: undefined
  },
  solo: {
    plan: "solo",
    label: "Solo",
    priceMonthlyCents: 2900,
    generationLimit: 100,
    projectLimit: 5,
    seatLimit: 1,
    featureGates: ["generation", "project", "figma_import"],
    stripeLookupKey: "blocksmith_solo_monthly"
  },
  pro: {
    plan: "pro",
    label: "Pro",
    priceMonthlyCents: 7900,
    generationLimit: 350,
    projectLimit: 20,
    seatLimit: 3,
    featureGates: [
      "generation",
      "project",
      "seat",
      "figma_import",
      "github_export"
    ],
    stripeLookupKey: "blocksmith_pro_monthly"
  },
  agency: {
    plan: "agency",
    label: "Agency",
    priceMonthlyCents: 19900,
    generationLimit: 1200,
    projectLimit: 100,
    seatLimit: 10,
    featureGates: [
      "generation",
      "project",
      "seat",
      "figma_import",
      "github_export",
      "team_brand",
      "white_label_preview"
    ],
    stripeLookupKey: "blocksmith_agency_monthly"
  }
};

export function initialMembershipForSignup(userId: string, teamId: string) {
  const role: TeamRole = "owner";

  return {
    userId,
    teamId,
    role
  };
}

export function getPlanLimits(plan: BillingPlan): PlanLimits {
  return PLAN_LIMITS[plan];
}

export function getAllPlanLimits(): PlanLimits[] {
  return Object.values(PLAN_LIMITS);
}

export function summarizePlanUsage(input: PlanUsageInput): PlanUsageSummary {
  const limits = getPlanLimits(input.plan);
  const counterByMetric = new Map(
    input.usageCounters.map((counter) => [counter.metric, counter])
  );

  const bucket = (metric: UsageMetric, defaultLimit: number): UsageBucket => {
    const counter = counterByMetric.get(metric);
    const limit = counter?.limit ?? defaultLimit;
    const used = counter?.used ?? 0;
    const remaining = Math.max(limit - used, 0);
    const percent =
      limit === 0 ? 0 : Math.min(Math.round((used / limit) * 100), 100);

    return { used, limit, remaining, percent };
  };

  return {
    plan: input.plan,
    planLabel: limits.label,
    totalCostCents: input.generationJobs.reduce(
      (total, job) => total + job.costCents,
      0
    ),
    generations: bucket("generations", limits.generationLimit),
    projects: bucket("projects", limits.projectLimit),
    seats: bucket("seats", limits.seatLimit),
    featureGates: limits.featureGates
  };
}

export function recordGenerationUsage(
  counter: UsageCounterInput
): UsageCounterInput {
  return {
    ...counter,
    used: counter.used + 1
  };
}

export function createUpgradeHref(reason: GateReason, feature: MeteredFeature) {
  return `/app/billing?reason=${reason}&feature=${feature}`;
}

export function canUseFeature(
  usage: PlanUsageSummary,
  feature: MeteredFeature
):
  | { allowed: true }
  | { allowed: false; reason: GateReason; upgradeHref: string } {
  if (feature === "generation" && usage.generations.remaining <= 0) {
    return {
      allowed: false,
      reason: "out_of_credits",
      upgradeHref: createUpgradeHref("out_of_credits", feature)
    };
  }

  if (feature === "project" && usage.projects.remaining <= 0) {
    return {
      allowed: false,
      reason: "project_cap",
      upgradeHref: createUpgradeHref("project_cap", feature)
    };
  }

  if (feature === "seat" && usage.seats.remaining <= 0) {
    return {
      allowed: false,
      reason: "seat_cap",
      upgradeHref: createUpgradeHref("seat_cap", feature)
    };
  }

  if (!usage.featureGates.includes(feature)) {
    return {
      allowed: false,
      reason: "gated_feature",
      upgradeHref: createUpgradeHref("gated_feature", feature)
    };
  }

  return { allowed: true };
}

export function createUpgradeRedirect(plan: Exclude<BillingPlan, "free">) {
  return {
    href: `/api/stripe/checkout?plan=${plan}`,
    label: `Upgrade to ${getPlanLimits(plan).label}`
  };
}
