import Link from "next/link";
import {
  CreditCard,
  ExternalLink,
  FileText,
  Gauge,
  PackagePlus,
  ReceiptText,
  ShieldAlert,
  Sparkles
} from "lucide-react";
import { Badge, Button, Card, Progress } from "@blocksmith/ui";
import type { UsageBucket } from "@blocksmith/db";
import { AccountShell } from "@/components/account-shell";
import { addOns, invoices, plans, usageSummary } from "@/lib/billing-data";

const reasonCopy = {
  out_of_credits: "Generation credits are fully used for this billing period.",
  project_cap: "Your current plan has reached its active project cap.",
  seat_cap: "Your team has reached its seat limit.",
  gated_feature: "This feature requires a higher plan."
} as const;

const usageMeters: { label: string; bucket: UsageBucket }[] = [
  { label: "Generation credits", bucket: usageSummary.generations },
  { label: "Active projects", bucket: usageSummary.projects },
  { label: "Team seats", bucket: usageSummary.seats }
];

export default async function BillingPage({
  searchParams
}: {
  searchParams?: Promise<{
    reason?: keyof typeof reasonCopy;
    feature?: string;
  }>;
}) {
  const params = await searchParams;
  const reason = params?.reason;

  return (
    <AccountShell>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-bs-text-muted">
            Billing & usage
          </p>
          <h1 className="mt-2 text-xl font-semibold">
            Plan, credits, invoices
          </h1>
          <p className="mt-1 text-sm text-bs-text-secondary">
            Manage Stripe checkout, customer portal, add-ons, and launch-ready
            usage enforcement from one screen.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="ghost">
            <Link href="/api/stripe/portal">
              <CreditCard size={14} /> Customer portal
            </Link>
          </Button>
          <Button asChild variant="primary">
            <Link href="/api/stripe/checkout?plan=solo">
              <Sparkles size={14} /> Upgrade
            </Link>
          </Button>
        </div>
      </div>

      {reason && reason in reasonCopy ? (
        <Card className="mt-5 border-bs-accent-tint-border bg-bs-accent-tint-fill">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-3">
              <ShieldAlert className="mt-1 text-bs-warning" size={18} />
              <div>
                <p className="text-md font-semibold text-bs-text-primary">
                  Upgrade required
                </p>
                <p className="mt-1 text-sm text-bs-text-secondary">
                  {reasonCopy[reason]}{" "}
                  {params?.feature ? `Feature: ${params.feature}.` : null}
                </p>
              </div>
            </div>
            <Button asChild variant="primary">
              <Link href="/api/stripe/checkout?plan=pro">Upgrade to Pro</Link>
            </Button>
          </div>
        </Card>
      ) : null}

      <div className="mt-6 grid gap-4 xl:grid-cols-[1fr_360px]">
        <section className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <Badge>{usageSummary.planLabel}</Badge>
                <h2 className="mt-3 text-lg font-semibold text-bs-text-primary">
                  Current plan
                </h2>
                <p className="mt-1 text-sm text-bs-text-secondary">
                  Free keeps the core magic moment testable. Paid plans unlock
                  more projects, seats, imports, exports, and team branding.
                </p>
              </div>
              <Button asChild variant="ghost">
                <Link href="/api/stripe/portal?section=subscription">
                  Manage plan <ExternalLink size={13} />
                </Link>
              </Button>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {usageMeters.map(({ label, bucket }) => (
                <div
                  key={label}
                  className="rounded-bs-lg border border-bs-border bg-bs-surface-1 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm text-bs-text-secondary">
                      {label}
                    </span>
                    <Gauge size={14} className="text-bs-accent" />
                  </div>
                  <div className="text-2xl font-semibold text-bs-text-primary">
                    {bucket.used}/{bucket.limit}
                  </div>
                  <Progress className="mt-3" value={bucket.percent} />
                  <p className="mt-2 text-xs text-bs-text-muted">
                    {bucket.remaining} remaining this period
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-4">
            {plans.map((plan) => (
              <Card
                key={plan.plan}
                className={
                  plan.plan === usageSummary.plan
                    ? "border-bs-accent-tint-border bg-bs-accent-tint-fill"
                    : undefined
                }
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-bs-text-primary">
                    {plan.label}
                  </h3>
                  {plan.plan === usageSummary.plan ? (
                    <Badge>Current</Badge>
                  ) : null}
                </div>
                <p className="mt-3 text-2xl font-semibold text-bs-text-primary">
                  ${plan.priceMonthlyCents / 100}
                  <span className="text-sm font-normal text-bs-text-muted">
                    /mo
                  </span>
                </p>
                <div className="mt-4 space-y-2 text-sm text-bs-text-secondary">
                  <p>{plan.generationLimit} generation credits</p>
                  <p>{plan.projectLimit} active projects</p>
                  <p>
                    {plan.seatLimit} seat{plan.seatLimit === 1 ? "" : "s"}
                  </p>
                </div>
                <Button
                  asChild
                  className="mt-5 w-full"
                  variant={
                    plan.plan === usageSummary.plan ? "ghost" : "primary"
                  }
                >
                  <Link
                    href={
                      plan.plan === "free"
                        ? "/app/new"
                        : `/api/stripe/checkout?plan=${plan.plan}`
                    }
                  >
                    {plan.plan === usageSummary.plan
                      ? "Keep plan"
                      : `Choose ${plan.label}`}
                  </Link>
                </Button>
              </Card>
            ))}
          </div>
        </section>

        <aside className="space-y-4">
          <Card>
            <div className="flex items-center gap-2">
              <ReceiptText size={15} className="text-bs-accent" />
              <h2 className="text-md font-semibold text-bs-text-primary">
                Invoices
              </h2>
            </div>
            <div className="mt-4 space-y-2">
              {invoices.map((invoice) => (
                <Link
                  key={invoice.number}
                  href={invoice.href}
                  className="flex items-center justify-between rounded-bs border border-bs-border bg-bs-surface-1 p-3 text-sm hover:bg-bs-surface-3"
                >
                  <span>
                    <span className="block text-bs-text-primary">
                      {invoice.number}
                    </span>
                    <span className="text-bs-text-muted">{invoice.date}</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-bs-text-primary">
                      {invoice.amount}
                    </span>
                    <span className="text-bs-success">{invoice.status}</span>
                  </span>
                </Link>
              ))}
            </div>
            <Button asChild className="mt-4 w-full" variant="ghost">
              <Link href="/api/stripe/portal?section=invoices">
                <FileText size={14} /> View all receipts
              </Link>
            </Button>
          </Card>

          <Card>
            <div className="flex items-center gap-2">
              <PackagePlus size={15} className="text-bs-accent" />
              <h2 className="text-md font-semibold text-bs-text-primary">
                Add-ons
              </h2>
            </div>
            <div className="mt-4 space-y-3">
              {addOns.map((addOn) => (
                <div
                  key={addOn.name}
                  className="rounded-bs border border-bs-border bg-bs-surface-1 p-3"
                >
                  <p className="text-sm font-medium text-bs-text-primary">
                    {addOn.name}
                  </p>
                  <p className="mt-1 text-sm text-bs-text-secondary">
                    {addOn.description}
                  </p>
                  <Button asChild className="mt-3" size="sm" variant="ghost">
                    <Link href={addOn.href}>Buy add-on</Link>
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </AccountShell>
  );
}
