import { NextResponse } from "next/server";
import { db } from "@blocksmith/db";
import { getAuthContext } from "@/lib/auth-helpers";

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [user, memberships, projects, generationJobs] = await Promise.all([
    db.user.findUnique({
      where: { id: ctx.userId },
      select: { name: true, email: true, createdAt: true }
    }),
    db.teamMembership.findMany({
      where: { userId: ctx.userId },
      select: {
        role: true,
        team: {
          select: {
            name: true,
            slug: true,
            subscription: { select: { plan: true, status: true } }
          }
        }
      }
    }),
    db.project.findMany({
      where: { teamId: ctx.teamId },
      select: {
        name: true,
        clientName: true,
        status: true,
        architecture: true,
        createdAt: true,
        updatedAt: true
      }
    }),
    db.generationJob.findMany({
      where: { project: { teamId: ctx.teamId } },
      select: {
        status: true,
        costCents: true,
        createdAt: true
      }
    })
  ]);

  return NextResponse.json(
    {
      exportedAt: new Date().toISOString(),
      account: user,
      teams: memberships.map((m) => ({
        name: m.team.name,
        slug: m.team.slug,
        role: m.role,
        plan: m.team.subscription?.plan ?? "free",
        status: m.team.subscription?.status ?? "none"
      })),
      projects,
      generationJobs: generationJobs.map((j) => ({
        status: j.status,
        costCents: j.costCents,
        createdAt: j.createdAt
      }))
    },
    {
      headers: {
        "Content-Disposition":
          "attachment; filename=blocksmith-account-export.json"
      }
    }
  );
}
