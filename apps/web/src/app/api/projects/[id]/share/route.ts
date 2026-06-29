import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { db } from "@blocksmith/db";
import { getProjectWithAuth } from "@/lib/auth-helpers";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await getProjectWithAuth(id);
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Revoke any existing non-expired tokens for this project
  await db.shareToken.updateMany({
    where: { projectId: id, isRevoked: false },
    data: { isRevoked: true }
  });

  const token = randomBytes(24).toString("base64url");
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

  const share = await db.shareToken.create({
    data: { projectId: id, token, expiresAt }
  });

  const baseUrl = process.env["NEXT_PUBLIC_APP_URL"] ?? "http://localhost:3000";
  const url = `${baseUrl}/p/${share.token}`;

  return NextResponse.json({
    token: share.token,
    url,
    expiresAt: share.expiresAt
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await getProjectWithAuth(id);
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.shareToken.updateMany({
    where: { projectId: id, isRevoked: false },
    data: { isRevoked: true }
  });

  return NextResponse.json({ revoked: true });
}
