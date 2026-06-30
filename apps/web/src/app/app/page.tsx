import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { Badge, Button, Card, Progress } from "@blocksmith/ui";
import { AccountShell } from "@/components/account-shell";
import { DashboardFilters } from "@/components/dashboard-filters";
import { ProjectActions } from "@/components/project-actions";
import { getAuthContext } from "@/lib/auth-helpers";
import { db, canUseFeature, summarizePlanUsage } from "@blocksmith/db";

const architectureLabels: Record<string, string> = {
  block_theme: "Block Theme / FSE",
  hybrid_acf: "Hybrid ACF",
  classic: "Classic"
};

const statusLabels: Record<string, string> = {
  draft: "Draft",
  planning: "Planning",
  generating: "Generating",
  reviewing: "Reviewing",
  ready: "Ready",
  exported: "Exported",
  archived: "Archived"
};

// Deterministic gradient based on project id
function thumbnailGradient(id: string): string {
  const hues = [210, 180, 270, 30, 150, 320];
  const h = hues[id.charCodeAt(0) % hues.length] ?? 210;
  return `bg-[linear-gradient(135deg,hsl(${h},60%,30%,0.22),rgba(255,255,255,0.04))]`;
}

function formatRelativeDate(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default async function DashboardPage({
  searchParams
}: {
  searchParams?: Promise<{
    q?: string;
    status?: string;
    sort?: string;
  }>;
}) {
  const ctx = await getAuthContext();

  // If no DB record yet (webhook not processed), show empty state
  if (!ctx) {
    return (
      <AccountShell>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="text-lg font-semibold">Setting up your workspace…</p>
          <p className="mt-2 text-sm text-bs-text-secondary">
            Your account is being created. Refresh in a moment.
          </p>
        </div>
      </AccountShell>
    );
  }

  const params = (await searchParams) ?? {};
  const query = params.q?.trim() ?? "";
  const statusFilter = params.status ?? "all";
  const sort = params.sort ?? "updated";

  const validStatuses = [
    "draft",
    "planning",
    "generating",
    "reviewing",
    "ready",
    "exported"
  ] as const;
  const status =
    statusFilter !== "all" &&
    validStatuses.includes(statusFilter as (typeof validStatuses)[number])
      ? (statusFilter as (typeof validStatuses)[number])
      : undefined;

  const where = {
    teamId: ctx.teamId,
    ...(status ? { status } : { status: { not: "archived" as const } }),
    ...(query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" as const } },
            { clientName: { contains: query, mode: "insensitive" as const } }
          ]
        }
      : {})
  };

  const orderBy =
    sort === "client"
      ? ({ clientName: "asc" as const } as const)
      : ({ updatedAt: "desc" as const } as const);

  const [projects, subscription, usageCounters, generationJobs] =
    await Promise.all([
      db.project.findMany({
        where,
        orderBy,
        include: {
          qaReports: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { score: true }
          }
        }
      }),
      db.subscription.findUnique({ where: { teamId: ctx.teamId } }),
      db.usageCounter.findMany({ where: { teamId: ctx.teamId } }),
      db.generationJob.findMany({
        where: { project: { teamId: ctx.teamId } },
        select: { costCents: true }
      })
    ]);

  const plan = subscription?.plan ?? "free";
  const usageSummary = summarizePlanUsage({
    plan,
    usageCounters: usageCounters.map((c) => ({
      metric: c.metric as "generations" | "projects" | "seats",
      used: c.used,
      limit: c.limit ?? undefined
    })),
    generationJobs: generationJobs.map((j) => ({ costCents: j.costCents }))
  });
  const projectGate = canUseFeature(usageSummary, "project");
  const atProjectCap = !projectGate.allowed;

  return (
    <AccountShell>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-bs-text-muted">
            Project library
          </p>
          <h1 className="mt-2 text-xl font-semibold">Your projects</h1>
          <p className="mt-1 text-sm text-bs-text-secondary">
            Search client themes, check health, and open the next handoff.
          </p>
        </div>
        <Button asChild variant="primary" aria-disabled={atProjectCap}>
          <Link
            href={
              atProjectCap
                ? (projectGate as { upgradeHref: string }).upgradeHref
                : "/app/new"
            }
          >
            <Plus size={15} />{" "}
            {atProjectCap ? "Upgrade to add project" : "New project"}
          </Link>
        </Button>
      </div>

      <Suspense>
        <DashboardFilters />
      </Suspense>

      {atProjectCap ? (
        <Card className="mt-4 flex items-center justify-between gap-4 border-bs-accent-tint-border bg-bs-accent-tint-fill">
          <div>
            <p className="text-md font-semibold text-bs-text-primary">
              Free project cap reached
            </p>
            <p className="text-sm text-bs-text-secondary">
              Free includes one active project. Upgrade before creating another
              theme.
            </p>
          </div>
          <Button asChild variant="ghost">
            <Link href="/app/billing">View plans</Link>
          </Button>
        </Card>
      ) : null}

      {projects.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center text-center">
          <p className="text-lg font-semibold">No projects yet</p>
          <p className="mt-2 text-sm text-bs-text-secondary">
            Start by pasting a client brief and we&apos;ll build 3 design
            directions.
          </p>
          <Button asChild variant="primary" className="mt-6">
            <Link href="/app/new">
              <Plus size={15} /> New project
            </Link>
          </Button>
        </div>
      ) : (
        <Card className="mt-6 overflow-hidden p-0">
          <div className="grid grid-cols-[minmax(220px,1.4fr)_minmax(140px,0.8fr)_120px_120px_120px_minmax(360px,auto)] border-b border-bs-border px-4 py-2.5 text-xs uppercase tracking-[0.08em] text-bs-text-muted">
            <span>Project</span>
            <span>Client</span>
            <span>Status</span>
            <span>Architecture</span>
            <span>Updated</span>
            <span>Actions</span>
          </div>
          {projects.map((project) => {
            const score = project.qaReports[0]?.score ?? null;
            const archLabel =
              architectureLabels[project.architecture] ?? project.architecture;
            const statusLabel = statusLabels[project.status] ?? project.status;

            return (
              <div
                key={project.id}
                className="grid grid-cols-[minmax(220px,1.4fr)_minmax(140px,0.8fr)_120px_120px_120px_minmax(360px,auto)] items-center border-b border-bs-border px-4 py-3 last:border-b-0 hover:bg-bs-surface-2"
              >
                <Link
                  href={`/app/projects/${project.id}/pages`}
                  className="flex min-w-0 items-center gap-3"
                >
                  <span
                    className={`size-10 shrink-0 rounded-bs border border-bs-border ${thumbnailGradient(project.id)}`}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-bs-text-primary">
                      {project.name}
                    </p>
                    {score !== null ? (
                      <div className="mt-1 flex items-center gap-2">
                        <Progress value={score} className="h-1 w-20" />
                        <span className="text-[10px] text-bs-text-muted">
                          {score}/100
                        </span>
                      </div>
                    ) : (
                      <p className="mt-1 text-[10px] text-bs-text-muted">
                        No QA report yet
                      </p>
                    )}
                  </div>
                </Link>
                <span className="truncate text-sm text-bs-text-secondary">
                  {project.clientName ?? "—"}
                </span>
                <span>
                  <Badge>{statusLabel}</Badge>
                </span>
                <span className="text-sm text-bs-text-secondary">
                  {archLabel}
                </span>
                <span className="text-sm text-bs-text-muted">
                  {formatRelativeDate(project.updatedAt)}
                </span>
                <ProjectActions projectId={project.id} />
              </div>
            );
          })}
        </Card>
      )}
    </AccountShell>
  );
}
