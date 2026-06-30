import { NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes } from "node:crypto";
import { db } from "@blocksmith/db";
import { getAuthContext } from "@/lib/auth-helpers";

const schema = z.object({
  email: z.string().email().optional(),
  role: z.enum(["member", "admin", "viewer"]).default("member"),
  inviteId: z.string().optional(),
  _action: z.enum(["revoke"]).optional()
});

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await request.formData();
  const emailField = form.get("email");
  const roleField = form.get("role");
  const inviteIdField = form.get("inviteId");
  const actionField = form.get("_action");
  const body = schema.safeParse({
    email: typeof emailField === "string" ? emailField : "",
    role: typeof roleField === "string" ? roleField : "",
    inviteId: typeof inviteIdField === "string" ? inviteIdField : "",
    _action: typeof actionField === "string" ? actionField : ""
  });

  if (!body.success) {
    return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
  }

  const { email, role, inviteId, _action } = body.data;

  // Revoke an existing invite
  if (_action === "revoke" && inviteId) {
    await db.teamInvite.update({
      where: { id: inviteId, teamId: ctx.teamId },
      data: { status: "revoked" }
    });
    return NextResponse.json({ ok: true });
  }

  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 422 });
  }

  // Create a new invite
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await db.teamInvite.create({
    data: {
      email,
      role,
      teamId: ctx.teamId,
      tokenHash: token,
      expiresAt
    }
  });

  // TODO: send invite email via the email provider (Phase E).
  return NextResponse.json({ ok: true }, { status: 201 });
}
