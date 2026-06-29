import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher([
  "/app(.*)",
  "/api/account(.*)",
  "/api/jobs(.*)",
  "/api/projects(.*)",
  "/api/stripe/(checkout|portal)(.*)"
]);

export default clerkMiddleware(async (auth, request) => {
  if (isProtectedRoute(request)) {
    await auth.protect();
  }

  const response = NextResponse.next();
  response.headers.set(
    "x-frame-options",
    request.nextUrl.pathname.startsWith("/p/") ? "SAMEORIGIN" : "DENY"
  );
  response.headers.set("x-content-type-options", "nosniff");
  response.headers.set("referrer-policy", "strict-origin-when-cross-origin");

  return response;
});

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"]
};
