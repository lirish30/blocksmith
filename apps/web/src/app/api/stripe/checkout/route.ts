import { NextResponse, type NextRequest } from "next/server";
import { getPlanLimits, type BillingPlan } from "@blocksmith/db";

const paidPlans = new Set(["solo", "pro", "agency"]);

export function GET(request: NextRequest) {
  const url = new URL(request.url);
  const plan = url.searchParams.get("plan") as BillingPlan | null;
  const addon = url.searchParams.get("addon");
  const configuredCheckoutUrl = process.env.STRIPE_CHECKOUT_URL;

  if (configuredCheckoutUrl) {
    const checkoutUrl = new URL(configuredCheckoutUrl);
    if (plan) checkoutUrl.searchParams.set("plan", plan);
    if (addon) checkoutUrl.searchParams.set("addon", addon);
    return NextResponse.redirect(checkoutUrl);
  }

  if (plan && paidPlans.has(plan)) {
    const lookupKey = getPlanLimits(plan).stripeLookupKey;
    return NextResponse.redirect(
      new URL(
        `/app/billing?checkout=pending&plan=${plan}&lookupKey=${lookupKey}`,
        request.url
      )
    );
  }

  if (addon) {
    return NextResponse.redirect(
      new URL(`/app/billing?checkout=pending&addon=${addon}`, request.url)
    );
  }

  return NextResponse.redirect(new URL("/app/billing", request.url));
}
