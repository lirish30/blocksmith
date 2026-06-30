import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@blocksmith/db";
import { getAuthContext } from "@/lib/auth-helpers";

const schema = z.object({
  membershipId: z.string(),
  _action: z.enum(["remove"])
});

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await request.formData();
  const membershipField = form.get("membershipId");
  const actionField = form.get("_action");
  const body = schema.safeParse({
    membershipId: typeof membershipField === "string" ? membershipField : "",
    _action: typeof actionField === "string" ? actionField : ""
  });

  if (!body.success) {
    return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
  }

  const { membershipId } = body.data;

  // Verify the membership belongs to the caller's team and is not the owner
  const membership = await db.teamMembership.findFirst({
    where: { id: membershipId, teamId: ctx.teamId, role: { not: "owner" } }
  });

  if (!membership) {
    return NextResponse.json(
      { error: "Membership not found or cannot be removed" },
      { status: 404 }
    );
  }

  await db.teamMembership.delete({ where: { id: membershipId } });

  return NextResponse.json({ ok: true });
}
