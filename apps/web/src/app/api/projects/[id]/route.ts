import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@blocksmith/db";
import { getProjectWithAuth, getAuthContext } from "@/lib/auth-helpers";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await getProjectWithAuth(id);

  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ project });
}

const patchProjectSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  clientName: z.string().optional(),
  status: z
    .enum([
      "draft",
      "planning",
      "generating",
      "reviewing",
      "ready",
      "exported",
      "archived"
    ])
    .optional(),
  rawBrief: z.string().min(1).optional()
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await getProjectWithAuth(id);
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = patchProjectSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
  }

  const { name, clientName, status, rawBrief } = body.data;

  const updated = await db.project.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(clientName !== undefined && { clientName }),
      ...(status !== undefined && { status }),
      ...(rawBrief !== undefined && {
        brief: {
          update: { rawBrief }
        }
      })
    },
    include: { brief: true }
  });

  return NextResponse.json({ project: updated });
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

  const ctx = await getAuthContext();
  if (!ctx)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await db.project.delete({ where: { id } });

  // Decrement projects usage counter
  await db.usageCounter.updateMany({
    where: { teamId: ctx.teamId, metric: "projects", used: { gt: 0 } },
    data: { used: { decrement: 1 } }
  });

  return NextResponse.json({ deleted: true });
}
