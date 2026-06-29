import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@blocksmith/db";
import { parseBriefToProjectSpec } from "@blocksmith/ai";
import { getAuthContext } from "@/lib/auth-helpers";
import { logEvent } from "@/lib/observability";

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await db.project.findMany({
    where: { team: { memberships: { some: { userId: ctx.userId } } } },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { versions: true } },
      qaReports: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { score: true }
      }
    }
  });

  return NextResponse.json({ projects });
}

const createProjectSchema = z.object({
  name: z.string().min(1).max(120),
  clientName: z.string().optional(),
  rawBrief: z.string().min(10),
  architecture: z
    .enum(["block_theme", "hybrid_acf", "classic"])
    .default("block_theme")
});

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = createProjectSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
  }

  const { name, clientName, rawBrief, architecture } = body.data;

  // Parse the brief into a structured spec (fast, local — no AI call needed here)
  const structuredSpec = parseBriefToProjectSpec(rawBrief);

  const project = await db.project.create({
    data: {
      name,
      clientName: clientName ?? null,
      architecture,
      status: "draft",
      teamId: ctx.teamId,
      brief: {
        create: {
          rawBrief,
          structuredSpec: JSON.parse(JSON.stringify(structuredSpec)) as object
        }
      }
    },
    include: { brief: true }
  });

  // Increment projects usage counter
  await db.usageCounter.updateMany({
    where: { teamId: ctx.teamId, metric: "projects" },
    data: { used: { increment: 1 } }
  });

  logEvent({ name: "project_created", projectId: project.id });

  return NextResponse.json({ project }, { status: 201 });
}
