import { NextResponse } from "next/server";
import { db } from "@blocksmith/db";

interface ClerkUserCreatedPayload {
  type?: string;
  data?: {
    id?: string;
    email_addresses?: Array<{ email_address?: string }>;
    first_name?: string | null;
    last_name?: string | null;
    image_url?: string | null;
  };
}

export async function POST(request: Request) {
  // Production hardening: verify svix signature using CLERK_WEBHOOK_SECRET
  // before processing. For now we trust the payload shape and check the secret header.
  const secret = process.env["CLERK_WEBHOOK_SECRET"];
  if (secret && secret !== "whsec_placeholder") {
    const svixId = request.headers.get("svix-id");
    if (!svixId) {
      return NextResponse.json(
        { error: "Missing svix-id header" },
        { status: 400 }
      );
    }
    // Full svix verification can be added here once svix is installed.
  }

  const payload = (await request.json()) as ClerkUserCreatedPayload;

  if (payload.type !== "user.created" || !payload.data?.id) {
    return NextResponse.json({ ignored: true });
  }

  const clerkUserId = payload.data.id;
  const email = payload.data.email_addresses?.[0]?.email_address ?? "";
  const name =
    [payload.data.first_name, payload.data.last_name]
      .filter(Boolean)
      .join(" ") || null;

  // Idempotent — skip if user already exists (replay protection)
  const existing = await db.user.findUnique({ where: { clerkUserId } });
  if (existing) {
    return NextResponse.json({ skipped: true, userId: existing.id });
  }

  const slug = `team-${clerkUserId
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase()
    .slice(0, 24)}-${Date.now().toString(36)}`;

  const result = await db.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        clerkUserId,
        email,
        name,
        imageUrl: payload.data?.image_url ?? null
      }
    });

    const team = await tx.team.create({
      data: {
        name: name ? `${name}'s workspace` : "My workspace",
        slug
      }
    });

    await tx.teamMembership.create({
      data: { userId: user.id, teamId: team.id, role: "owner" }
    });

    await tx.subscription.create({
      data: { teamId: team.id, plan: "free", status: "active" }
    });

    // Seed usage counters for all tracked metrics
    await tx.usageCounter.createMany({
      data: [
        { teamId: team.id, metric: "generations", used: 0, limit: 10 },
        { teamId: team.id, metric: "projects", used: 0, limit: 1 },
        { teamId: team.id, metric: "seats", used: 1, limit: 1 }
      ]
    });

    return { user, team };
  });

  return NextResponse.json(
    {
      userId: result.user.id,
      teamId: result.team.id
    },
    { status: 201 }
  );
}
