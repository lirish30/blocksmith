import Link from "next/link";
import {
  Archive,
  Copy,
  Download,
  MoreHorizontal,
  Plus,
  Search,
  Share2,
  Trash2
} from "lucide-react";
import { Badge, Button, Card, Input, Progress } from "@blocksmith/ui";
import { AccountShell } from "@/components/account-shell";
import { getAuthContext } from "@/lib/auth-helpers";
import { db, canUseFeature, summarizePlanUsage } from "@blocksmith/db";

const projectActions = [
  { label: "Open", icon: MoreHorizontal },
  { label: "Rename", icon: MoreHorizontal },
  { label: "Duplicate", icon: Copy },
  { label: "Share", icon: Share2 },
  { label: "Export", icon: Download },
  { label: "Archive", icon: Archive },
  { label: "Delete", icon: Trash2 }
] as const;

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

export default async function DashboardPage() {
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

  const [projects, subscription, usageCounters, generationJobs] =
    await Promise.all([
      db.project.findMany({
        where: { teamId: ctx.teamId, status: { not: "archived" } },
        orderBy: { updatedAt: "desc" },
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

      <div className="mt-6 grid gap-3 lg:grid-cols-[1fr_auto_auto]">
        <label className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-bs-text-muted"
            size={14}
          />
          <Input
            className="w-full pl-9"
            placeholder="Search projects or clients"
          />
        </label>
        <select className="h-9 rounded-bs border border-bs-border bg-bs-surface-1 px-3 text-sm text-bs-text-primary">
          <option>Status: all</option>
          <option>Draft</option>
          <option>Planning</option>
          <option>Ready</option>
          <option>Exported</option>
        </select>
        <select className="h-9 rounded-bs border border-bs-border bg-bs-surface-1 px-3 text-sm text-bs-text-primary">
          <option>Sort: last edited</option>
          <option>Health score</option>
          <option>Client</option>
        </select>
      </div>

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
        <div className="mt-6 grid gap-4 xl:grid-cols-3 md:grid-cols-2">
          {projects.map((project) => {
            const score = project.qaReports[0]?.score ?? null;
            const archLabel =
              architectureLabels[project.architecture] ?? project.architecture;
            const statusLabel = statusLabels[project.status] ?? project.status;

            return (
              <Card
                key={project.id}
                className="overflow-hidden p-0 hover:bg-bs-surface-3"
              >
                <Link href={`/app/projects/${project.id}/pages`}>
                  <div
                    className={`h-28 border-b border-bs-border ${thumbnailGradient(project.id)}`}
                  />
                  <div className="space-y-4 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-md font-semibold text-bs-text-primary">
                          {project.name}
                        </p>
                        <p className="text-sm text-bs-text-muted">
                          {project.clientName ?? "—"}
                        </p>
                      </div>
                      <Badge>{statusLabel}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm text-bs-text-secondary">
                      <span>{archLabel}</span>
                      <span>{formatRelativeDate(project.updatedAt)}</span>
                    </div>
                    {score !== null ? (
                      <div>
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span>Theme Health Score</span>
                          <span className="text-bs-text-primary">
                            {score}/100
                          </span>
                        </div>
                        <Progress value={score} />
                      </div>
                    ) : (
                      <p className="text-xs text-bs-text-muted">
                        No QA report yet
                      </p>
                    )}
                  </div>
                </Link>
                <div className="flex items-center gap-1 border-t border-bs-border p-2">
                  {projectActions.map(({ label, icon: Icon }) => {
                    const hrefs: Record<string, string> = {
                      Open: `/app/projects/${project.id}/pages`,
                      Rename: `/app/projects/${project.id}/brief`,
                      Duplicate: "/app/new",
                      Share: `/app/projects/${project.id}/export`,
                      Export: `/app/projects/${project.id}/export`,
                      Archive: "/app",
                      Delete: "/app"
                    };
                    return (
                      <Button key={label} asChild variant="ghost" size="sm">
                        <Link href={hrefs[label] ?? "/app"}>
                          <Icon size={13} /> {label}
                        </Link>
                      </Button>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </AccountShell>
  );
}
