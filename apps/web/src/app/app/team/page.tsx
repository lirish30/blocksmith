import Link from "next/link";
import {
  Crown,
  MailPlus,
  Paintbrush,
  ShieldCheck,
  UserMinus,
  Users
} from "lucide-react";
import { Badge, Button, Card, Input, Progress } from "@blocksmith/ui";
import { AccountShell } from "@/components/account-shell";
import { getAuthContext } from "@/lib/auth-helpers";
import { db, canUseFeature, summarizePlanUsage } from "@blocksmith/db";

export default async function TeamPage() {
  const ctx = await getAuthContext();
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

  const [memberships, invites, subscription, usageCounters, generationJobs] =
    await Promise.all([
      db.teamMembership.findMany({
        where: { teamId: ctx.teamId },
        include: {
          user: { select: { name: true, email: true, imageUrl: true } }
        },
        orderBy: { createdAt: "asc" }
      }),
      db.teamInvite.findMany({
        where: { teamId: ctx.teamId, status: "pending" },
        orderBy: { createdAt: "desc" }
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
  const seatGate = canUseFeature(usageSummary, "seat");
  const brandGate = canUseFeature(usageSummary, "team_brand");

  return (
    <AccountShell>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-bs-text-muted">
            Team & members
          </p>
          <h1 className="mt-2 text-xl font-semibold">Members, seats, brand</h1>
          <p className="mt-1 text-sm text-bs-text-secondary">
            Invite teammates, manage roles, track seats, and configure
            Agency-grade shared brand settings.
          </p>
        </div>
        <Button asChild variant={seatGate.allowed ? "primary" : "ghost"}>
          <Link href={seatGate.allowed ? "/app/team#invite" : "/app/billing"}>
            <MailPlus size={14} />{" "}
            {seatGate.allowed ? "Invite member" : "Upgrade for seats"}
          </Link>
        </Button>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1fr_360px]">
        <section className="space-y-4">
          <Card id="invite" className="border-bs-accent-tint-border">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Badge>Invite</Badge>
                <h2 className="mt-2 text-lg font-semibold text-bs-text-primary">
                  Add a teammate
                </h2>
                <p className="mt-1 text-sm text-bs-text-secondary">
                  Owners and admins can invite collaborators up to the plan seat
                  limit. Extra seats deep-link to Billing.
                </p>
              </div>
              {!seatGate.allowed ? <Badge>Seat limit reached</Badge> : null}
            </div>
            <form
              className="mt-5 grid gap-3 md:grid-cols-[1fr_150px_auto]"
              action="/api/team/invite"
              method="POST"
            >
              <Input
                placeholder="teammate@example.com"
                type="email"
                name="email"
                required
              />
              <select
                className="h-9 rounded-bs border border-bs-border bg-bs-surface-1 px-3 text-sm text-bs-text-primary"
                name="role"
                defaultValue="member"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
                <option value="viewer">Viewer</option>
              </select>
              <Button type="submit" variant="primary">
                Send invite
              </Button>
            </form>
          </Card>

          <Card>
            <div className="flex items-center gap-2">
              <Users size={16} className="text-bs-accent" />
              <h2 className="text-lg font-semibold text-bs-text-primary">
                Members
              </h2>
            </div>
            <div className="mt-4 overflow-hidden rounded-bs-lg border border-bs-border">
              <table className="w-full border-collapse text-sm">
                <thead className="bg-bs-surface-1 text-xs uppercase tracking-[0.08em] text-bs-text-muted">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Name</th>
                    <th className="px-3 py-2 text-left font-medium">Role</th>
                    <th className="px-3 py-2 text-left font-medium">Status</th>
                    <th className="px-3 py-2 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {memberships.map((m) => (
                    <tr key={m.id} className="border-t border-bs-border">
                      <td className="px-3 py-3">
                        <span className="block text-bs-text-primary">
                          {m.user.name ?? m.user.email}
                        </span>
                        <span className="text-bs-text-muted">
                          {m.user.email}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <Badge>{m.role}</Badge>
                      </td>
                      <td className="px-3 py-3">
                        <Badge>Active</Badge>
                      </td>
                      <td className="px-3 py-3 text-right">
                        {m.role !== "owner" ? (
                          <form action="/api/team/members" method="POST">
                            <input
                              type="hidden"
                              name="membershipId"
                              value={m.id}
                            />
                            <input
                              type="hidden"
                              name="_action"
                              value="remove"
                            />
                            <Button size="sm" type="submit" variant="ghost">
                              <UserMinus size={13} /> Remove
                            </Button>
                          </form>
                        ) : (
                          <span className="text-xs text-bs-text-muted">
                            Owner
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-bs-text-primary">
              Pending invites
            </h2>
            {invites.length === 0 ? (
              <p className="mt-4 text-sm text-bs-text-secondary">
                No pending invites.
              </p>
            ) : (
              <div className="mt-4 space-y-2">
                {invites.map((invite) => (
                  <div
                    key={invite.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-bs border border-bs-border bg-bs-surface-1 p-3 text-sm"
                  >
                    <span>
                      <span className="block text-bs-text-primary">
                        {invite.email}
                      </span>
                      <span className="text-bs-text-muted">
                        {invite.role} · expires{" "}
                        {invite.expiresAt.toLocaleDateString()}
                      </span>
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge>{invite.status}</Badge>
                      <form action="/api/team/invite" method="POST">
                        <input
                          type="hidden"
                          name="inviteId"
                          value={invite.id}
                        />
                        <input type="hidden" name="_action" value="revoke" />
                        <Button size="sm" type="submit" variant="ghost">
                          Revoke
                        </Button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </section>

        <aside className="space-y-4">
          <Card>
            <div className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-bs-accent" />
              <h2 className="text-md font-semibold text-bs-text-primary">
                Seat usage
              </h2>
            </div>
            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm">
                <span>{usageSummary.seats.used} used</span>
                <span>{usageSummary.seats.limit} included</span>
              </div>
              <Progress value={usageSummary.seats.percent} />
            </div>
            {!seatGate.allowed ? (
              <Button asChild className="mt-4 w-full" variant="primary">
                <Link href="/app/billing">Increase seat limit</Link>
              </Button>
            ) : null}
          </Card>

          <Card
            className={
              brandGate.allowed
                ? undefined
                : "border-bs-accent-tint-border bg-bs-accent-tint-fill"
            }
          >
            <div className="flex items-center gap-2">
              <Paintbrush size={15} className="text-bs-accent" />
              <h2 className="text-md font-semibold text-bs-text-primary">
                Team brand
              </h2>
            </div>
            <p className="mt-3 text-sm text-bs-text-secondary">
              Agency+ teams can set a logo, support email, preview domain, and
              white-label client preview identity.
            </p>
            <div className="mt-4 space-y-3">
              <Input
                placeholder="Support email"
                disabled={!brandGate.allowed}
              />
              <Input
                placeholder="preview.youragency.com"
                disabled={!brandGate.allowed}
              />
            </div>
            {!brandGate.allowed ? (
              <Button asChild className="mt-4 w-full" variant="primary">
                <Link href="/app/billing">
                  <Crown size={14} /> Unlock Agency brand
                </Link>
              </Button>
            ) : (
              <Button className="mt-4 w-full" variant="ghost">
                Save brand
              </Button>
            )}
          </Card>
        </aside>
      </div>
    </AccountShell>
  );
}
