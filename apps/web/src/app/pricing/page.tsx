import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button, Card } from "@blocksmith/ui";
import { plans } from "@/lib/billing-data";

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-bs-bg px-5 py-10 text-bs-text-primary">
      <nav className="mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/" className="text-md font-semibold">
          Blocksmith
        </Link>
        <Button asChild variant="ghost">
          <Link href="/login">Log in</Link>
        </Button>
      </nav>
      <section className="mx-auto max-w-6xl py-16">
        <p className="text-xs uppercase tracking-[0.08em] text-bs-accent-light">
          Pricing
        </p>
        <h1 className="mt-4 max-w-2xl text-4xl font-light">
          Start with the magic moment, then scale client delivery.
        </h1>
        <div className="mt-10 grid gap-4 lg:grid-cols-4">
          {plans.map((plan) => (
            <Card key={plan.plan}>
              <h2 className="text-lg font-semibold">{plan.label}</h2>
              <p className="mt-3 text-3xl font-semibold">
                ${plan.priceMonthlyCents / 100}
                <span className="text-sm font-normal text-bs-text-muted">
                  /mo
                </span>
              </p>
              <div className="mt-5 space-y-2 text-sm text-bs-text-secondary">
                {[
                  `${plan.generationLimit} generation credits`,
                  `${plan.projectLimit} active projects`,
                  `${plan.seatLimit} team seat${plan.seatLimit === 1 ? "" : "s"}`
                ].map((item) => (
                  <p key={item} className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-bs-success" />
                    {item}
                  </p>
                ))}
              </div>
              <Button asChild className="mt-6 w-full" variant="primary">
                <Link href={`/signup?plan=${plan.plan}`}>
                  Start {plan.label}
                </Link>
              </Button>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
