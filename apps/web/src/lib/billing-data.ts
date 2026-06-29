import {
  canUseFeature,
  getAllPlanLimits,
  summarizePlanUsage,
  db,
  type BillingPlan,
  type MeteredFeature,
  type PlanUsageSummary
} from "@blocksmith/db";

export const currentPlan: BillingPlan = "free";

// Static fallback for contexts where we don't have a real user (e.g. pre-auth)
export const usageSummary = summarizePlanUsage({
  plan: "free",
  usageCounters: [
    { metric: "generations", used: 0, limit: 10 },
    { metric: "projects", used: 0, limit: 1 },
    { metric: "seats", used: 1, limit: 1 }
  ],
  generationJobs: []
});

export const plans = getAllPlanLimits();

export const invoices = [
  {
    number: "INV-2026-0007",
    date: "Jun 27, 2026",
    amount: "$0.00",
    status: "Paid",
    href: "/api/stripe/portal?section=invoices"
  },
  {
    number: "INV-2026-0006",
    date: "May 27, 2026",
    amount: "$0.00",
    status: "Paid",
    href: "/api/stripe/portal?section=invoices"
  }
];

export const addOns = [
  {
    name: "Extra 100 credits",
    description: "One-time pack for overflow generations.",
    href: "/api/stripe/checkout?addon=extra-credits-100"
  },
  {
    name: "Preview environment",
    description: "Temporary server WP preview for plugin-heavy builds.",
    href: "/api/stripe/checkout?addon=preview-env"
  },
  {
    name: "Figma import pack",
    description: "Ten additional Figma import analyses.",
    href: "/api/stripe/checkout?addon=figma-import-10"
  }
];

export function gateFor(summary: PlanUsageSummary, feature: MeteredFeature) {
  return canUseFeature(summary, feature);
}

/**
 * Fetches real billing data for a team from the DB.
 * Use this in async server components where real usage matters.
 */
export async function getTeamBillingData(
  teamId: string
): Promise<PlanUsageSummary> {
  const [subscription, counters, recentJobs] = await Promise.all([
    db.subscription.findUnique({ where: { teamId } }),
    db.usageCounter.findMany({ where: { teamId } }),
    db.generationJob.findMany({
      where: { project: { teamId }, status: "completed" },
      select: { costCents: true },
      orderBy: { createdAt: "desc" },
      take: 200
    })
  ]);

  const plan = subscription?.plan ?? "free";

  return summarizePlanUsage({
    plan,
    usageCounters: counters.map((c) => ({
      metric: c.metric as "generations" | "projects" | "seats",
      used: c.used,
      limit: c.limit ?? undefined
    })),
    generationJobs: recentJobs.map((j) => ({ costCents: j.costCents }))
  });
}
