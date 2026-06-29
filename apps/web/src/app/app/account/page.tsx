import Link from "next/link";
import {
  Bell,
  Download,
  Github,
  KeyRound,
  Mail,
  ShieldAlert,
  UserCircle2
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge, Button, Card, Input } from "@blocksmith/ui";
import { AccountShell } from "@/components/account-shell";

const notifications = [
  ["Export ready emails", true],
  ["QA failures and security warnings", true],
  ["Product updates", false],
  ["Weekly usage summary", true]
] as const;

const connectedAccounts: {
  name: string;
  status: string;
  icon: LucideIcon;
}[] = [
  { name: "Google", status: "Connected", icon: Mail },
  { name: "GitHub", status: "Connect for repository exports", icon: Github }
];

export default function AccountPage() {
  return (
    <AccountShell>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-bs-text-muted">
            Account & settings
          </p>
          <h1 className="mt-2 text-xl font-semibold">
            Profile and preferences
          </h1>
          <p className="mt-1 text-sm text-bs-text-secondary">
            Manage identity, security, connected accounts, default theme
            settings, notifications, export, and deletion.
          </p>
        </div>
        <Button asChild variant="ghost">
          <Link href="/api/account/export">
            <Download size={14} /> Export my data
          </Link>
        </Button>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1fr_360px]">
        <section className="space-y-4">
          <Card>
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-bs-full border border-bs-border bg-bs-surface-3">
                <UserCircle2 className="text-bs-accent" size={22} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-bs-text-primary">
                  Profile
                </h2>
                <p className="text-sm text-bs-text-secondary">
                  This profile appears in team membership, invites, and client
                  approval activity.
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm">
                Name
                <Input defaultValue="Logan Irish" />
              </label>
              <label className="grid gap-2 text-sm">
                Email
                <Input defaultValue="logan@example.com" type="email" />
              </label>
              <label className="grid gap-2 text-sm md:col-span-2">
                Avatar
                <input
                  className="rounded-bs border border-dashed border-bs-border bg-bs-surface-1 p-4 text-sm text-bs-text-secondary file:mr-3 file:rounded-bs file:border-0 file:bg-bs-accent-tint-fill file:px-3 file:py-2 file:text-bs-accent-light"
                  type="file"
                />
              </label>
            </div>
            <Button className="mt-5" variant="primary">
              Save profile
            </Button>
          </Card>

          <Card>
            <div className="flex items-center gap-2">
              <KeyRound size={16} className="text-bs-accent" />
              <h2 className="text-lg font-semibold text-bs-text-primary">
                Password
              </h2>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <label className="grid gap-2 text-sm">
                Current password
                <Input type="password" />
              </label>
              <label className="grid gap-2 text-sm">
                New password
                <Input type="password" />
              </label>
              <label className="grid gap-2 text-sm">
                Confirm password
                <Input type="password" />
              </label>
            </div>
            <Button className="mt-5" variant="ghost">
              Update password
            </Button>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-bs-text-primary">
              Default build settings
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm">
                Default architecture
                <select className="h-9 rounded-bs border border-bs-border bg-bs-surface-1 px-3 text-sm text-bs-text-primary">
                  <option>Block Theme / FSE</option>
                  <option>Hybrid ACF</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm">
                Default export package
                <select className="h-9 rounded-bs border border-bs-border bg-bs-surface-1 px-3 text-sm text-bs-text-primary">
                  <option>Theme ZIP + install guide</option>
                  <option>Theme ZIP + child theme + docs</option>
                </select>
              </label>
            </div>
          </Card>
        </section>

        <aside className="space-y-4">
          <Card>
            <div className="flex items-center gap-2">
              <Mail size={15} className="text-bs-accent" />
              <h2 className="text-md font-semibold text-bs-text-primary">
                Connected accounts
              </h2>
            </div>
            <div className="mt-4 space-y-3">
              {connectedAccounts.map(({ name, status, icon: Icon }) => (
                <div
                  key={name}
                  className="flex items-center justify-between gap-3 rounded-bs border border-bs-border bg-bs-surface-1 p-3"
                >
                  <div className="flex items-center gap-2">
                    <Icon size={15} className="text-bs-accent" />
                    <span className="text-sm text-bs-text-primary">{name}</span>
                  </div>
                  <Badge>{status}</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-2">
              <Bell size={15} className="text-bs-accent" />
              <h2 className="text-md font-semibold text-bs-text-primary">
                Notifications
              </h2>
            </div>
            <div className="mt-4 space-y-3">
              {notifications.map(([label, checked]) => (
                <label
                  key={label}
                  className="flex items-center justify-between gap-4 rounded-bs border border-bs-border bg-bs-surface-1 p-3 text-sm"
                >
                  <span>{label}</span>
                  <input type="checkbox" defaultChecked={checked} />
                </label>
              ))}
            </div>
          </Card>

          <Card className="border-bs-danger/40">
            <div className="flex items-center gap-2">
              <ShieldAlert size={15} className="text-bs-danger" />
              <h2 className="text-md font-semibold text-bs-text-primary">
                Danger zone
              </h2>
            </div>
            <p className="mt-3 text-sm text-bs-text-secondary">
              Export your data before deleting the account. Deletion removes
              profile data and schedules project artifacts for cleanup.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild variant="ghost">
                <Link href="/api/account/export">Export data</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/app/account?confirmDelete=true">
                  Delete account
                </Link>
              </Button>
            </div>
          </Card>
        </aside>
      </div>
    </AccountShell>
  );
}
