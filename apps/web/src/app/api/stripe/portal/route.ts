import { NextResponse, type NextRequest } from "next/server";

export function GET(request: NextRequest) {
  const url = new URL(request.url);
  const configuredPortalUrl = process.env.STRIPE_CUSTOMER_PORTAL_URL;

  if (configuredPortalUrl) {
    const portalUrl = new URL(configuredPortalUrl);
    const section = url.searchParams.get("section");
    if (section) portalUrl.searchParams.set("section", section);
    return NextResponse.redirect(portalUrl);
  }

  return NextResponse.redirect(
    new URL(
      `/app/billing?portal=pending${
        url.searchParams.get("section")
          ? `&section=${url.searchParams.get("section")}`
          : ""
      }`,
      request.url
    )
  );
}
