import { NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "@blocksmith/db";
import { logEvent } from "@/lib/observability";

function getStripe() {
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key || key === "sk_test_placeholder") return null;
  return new Stripe(key);
}

export async function POST(request: Request) {
  const stripe = getStripe();
  const rawBody = await request.text();
  const sig = request.headers.get("stripe-signature");
  const webhookSecret = process.env["STRIPE_WEBHOOK_SECRET"];

  let event: Stripe.Event;

  if (stripe && sig && webhookSecret && webhookSecret !== "whsec_placeholder") {
    try {
      event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Webhook signature verification failed";
      return NextResponse.json({ error: message }, { status: 400 });
    }
  } else {
    // In dev/stub mode: parse body directly (no signature verification)
    try {
      event = JSON.parse(rawBody) as Stripe.Event;
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
  }

  logEvent({ name: "stripe_webhook", details: { type: event.type } });

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const customerId = session.customer as string | null;
      const subscriptionId = session.subscription as string | null;
      const clientRef = session.client_reference_id; // teamId passed at checkout

      if (clientRef && subscriptionId) {
        // Determine plan from metadata or subscription lookup
        const planLookup = session.metadata?.["plan"];
        const plan = (
          ["solo", "pro", "agency"].includes(planLookup ?? "")
            ? planLookup
            : "solo"
        ) as "solo" | "pro" | "agency";

        await db.subscription.upsert({
          where: { teamId: clientRef },
          create: {
            teamId: clientRef,
            plan,
            status: "active",
            stripeCustomerId: customerId ?? undefined,
            stripeSubscriptionId: subscriptionId
          },
          update: {
            plan,
            status: "active",
            stripeCustomerId: customerId ?? undefined,
            stripeSubscriptionId: subscriptionId
          }
        });

        // Update plan limits on usage counters
        const limits: Record<
          string,
          { generations: number; projects: number; seats: number }
        > = {
          solo: { generations: 100, projects: 5, seats: 1 },
          pro: { generations: 350, projects: 20, seats: 3 },
          agency: { generations: 1200, projects: 100, seats: 10 }
        };
        const planLimits = limits[plan];
        if (planLimits) {
          await db.usageCounter.updateMany({
            where: { teamId: clientRef, metric: "generations" },
            data: { limit: planLimits.generations }
          });
          await db.usageCounter.updateMany({
            where: { teamId: clientRef, metric: "projects" },
            data: { limit: planLimits.projects }
          });
          await db.usageCounter.updateMany({
            where: { teamId: clientRef, metric: "seats" },
            data: { limit: planLimits.seats }
          });
        }
      }
      break;
    }

    case "invoice.paid": {
      const invoice = event.data.object;
      const customerId = invoice.customer as string | null;
      if (!customerId) break;

      const sub = await db.subscription.findFirst({
        where: { stripeCustomerId: customerId }
      });
      if (!sub) break;

      await db.invoice.create({
        data: {
          teamId: sub.teamId,
          stripeInvoiceId: invoice.id,
          number: invoice.number ?? undefined,
          status: "paid",
          amountDueCents: invoice.amount_due,
          amountPaidCents: invoice.amount_paid,
          hostedInvoiceUrl: invoice.hosted_invoice_url ?? undefined,
          invoicePdfUrl: invoice.invoice_pdf ?? undefined,
          paidAt: new Date()
        }
      });
      break;
    }

    case "customer.subscription.updated": {
      const subscription = event.data.object;
      const customerId = subscription.customer as string;
      const sub = await db.subscription.findFirst({
        where: { stripeCustomerId: customerId }
      });
      if (!sub) break;

      // current_period_* fields moved to subscription items in Stripe v22
      const rawSub = subscription as unknown as Record<string, unknown>;
      const periodStart =
        typeof rawSub["current_period_start"] === "number"
          ? new Date(rawSub["current_period_start"] * 1000)
          : undefined;
      const periodEnd =
        typeof rawSub["current_period_end"] === "number"
          ? new Date(rawSub["current_period_end"] * 1000)
          : undefined;

      await db.subscription.update({
        where: { id: sub.id },
        data: {
          status: subscription.status as
            | "active"
            | "past_due"
            | "canceled"
            | "trialing"
            | "incomplete",
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
          ...(periodStart && { currentPeriodStart: periodStart }),
          ...(periodEnd && { currentPeriodEnd: periodEnd })
        }
      });
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object;
      const customerId = subscription.customer as string;
      const sub = await db.subscription.findFirst({
        where: { stripeCustomerId: customerId }
      });
      if (!sub) break;

      await db.subscription.update({
        where: { id: sub.id },
        data: { plan: "free", status: "canceled" }
      });

      // Reset limits to free tier
      await db.usageCounter.updateMany({
        where: { teamId: sub.teamId, metric: "generations" },
        data: { limit: 10 }
      });
      await db.usageCounter.updateMany({
        where: { teamId: sub.teamId, metric: "projects" },
        data: { limit: 1 }
      });
      break;
    }

    default:
      break;
  }

  return NextResponse.json({ received: true });
}
