import { auth } from "@clerk/nextjs/server";
import { db } from "@blocksmith/db";

export interface AuthContext {
  clerkUserId: string;
  userId: string;
  teamId: string;
}

/**
 * Resolves the current Clerk session to a DB User + Team.
 * Returns null if the user has no DB record yet (signup webhook not yet processed).
 */
export async function getAuthContext(): Promise<AuthContext | null> {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) return null;

  const membership = await db.teamMembership.findFirst({
    where: { user: { clerkUserId } },
    include: { user: true }
  });

  if (!membership) return null;

  return {
    clerkUserId,
    userId: membership.userId,
    teamId: membership.teamId
  };
}

/**
 * Asserts the current user owns or is a member of the project.
 * Returns the project or null if access is denied.
 */
export async function getProjectWithAuth(projectId: string) {
  const ctx = await getAuthContext();
  if (!ctx) return null;

  return db.project.findFirst({
    where: {
      id: projectId,
      team: { memberships: { some: { userId: ctx.userId } } }
    },
    include: {
      brief: true,
      versions: { orderBy: { version: "desc" }, take: 1 },
      directions: { orderBy: { sortOrder: "asc" } },
      generationJobs: {
        where: { status: { in: ["queued", "running"] } },
        orderBy: { createdAt: "desc" },
        take: 5
      },
      qaReports: {
        orderBy: { createdAt: "desc" },
        take: 1
      }
    }
  });
}
