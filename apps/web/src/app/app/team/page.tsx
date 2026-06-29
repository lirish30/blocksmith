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
import { gateFor, usageSummary } from "@/lib/billing-data";

const members = [
  {
    name: "Logan Irish",
    email: "logan@example.com",
    role: "Owner",
    status: "Active"
  }
];

const invites = [
  {
    email: "producer@agency.test",
    role: "Member",
    status: "Pending",
    expires: "Expires in 6 days"
  }
];

export default function TeamPage() {
  const seatGate = gateFor(usageSummary, "seat");
  const brandGate = gateFor(usageSummary, "team_brand");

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
          <Link
            href={seatGate.allowed ? "/app/team#invite" : seatGate.upgradeHref}
          >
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
            <div className="mt-5 grid gap-3 md:grid-cols-[1fr_150px_auto]">
              <Input placeholder="teammate@example.com" type="email" />
              <select className="h-9 rounded-bs border border-bs-border bg-bs-surface-1 px-3 text-sm text-bs-text-primary">
                <option>Member</option>
                <option>Admin</option>
                <option>Viewer</option>
              </select>
              <Button asChild variant="primary">
                <Link
                  href={
                    seatGate.allowed
                      ? "/app/team?invite=sent"
                      : seatGate.upgradeHref
                  }
                >
                  Send invite
                </Link>
              </Button>
            </div>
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
                  {members.map((member) => (
                    <tr
                      key={member.email}
                      className="border-t border-bs-border"
                    >
                      <td className="px-3 py-3">
                        <span className="block text-bs-text-primary">
                          {member.name}
                        </span>
                        <span className="text-bs-text-muted">
                          {member.email}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <select
                          className="h-8 rounded-bs border border-bs-border bg-bs-surface-1 px-2 text-sm"
                          defaultValue={member.role}
                        >
                          <option>Owner</option>
                          <option>Admin</option>
                          <option>Member</option>
                          <option>Viewer</option>
                        </select>
                      </td>
                      <td className="px-3 py-3">
                        <Badge>{member.status}</Badge>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <Button size="sm" variant="ghost">
                          <UserMinus size={13} /> Remove
                        </Button>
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
            <div className="mt-4 space-y-2">
              {invites.map((invite) => (
                <div
                  key={invite.email}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-bs border border-bs-border bg-bs-surface-1 p-3 text-sm"
                >
                  <span>
                    <span className="block text-bs-text-primary">
                      {invite.email}
                    </span>
                    <span className="text-bs-text-muted">
                      {invite.role} · {invite.expires}
                    </span>
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge>{invite.status}</Badge>
                    <Button size="sm" variant="ghost">
                      Revoke
                    </Button>
                  </div>
                </div>
              ))}
            </div>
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
                <Link href={seatGate.upgradeHref}>Increase seat limit</Link>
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
                <Link href={brandGate.upgradeHref}>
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
