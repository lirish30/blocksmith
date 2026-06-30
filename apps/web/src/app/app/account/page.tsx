import Link from "next/link";
import {
  Bell,
  Download,
  Github,
  Mail,
  ShieldAlert,
  UserCircle2
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge, Button, Card } from "@blocksmith/ui";
import { AccountShell } from "@/components/account-shell";
import { AccountSettingsForm } from "@/components/account-settings-form";
import { getAuthContext } from "@/lib/auth-helpers";
import { db } from "@blocksmith/db";

const connectedAccounts: {
  name: string;
  icon: LucideIcon;
}[] = [
  { name: "Google", icon: Mail },
  { name: "GitHub", icon: Github }
];

export default async function AccountPage() {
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

  const [user, settings] = await Promise.all([
    db.user.findUnique({
      where: { id: ctx.userId },
      select: { name: true, email: true }
    }),
    db.accountSetting.findUnique({ where: { userId: ctx.userId } })
  ]);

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
          <AccountSettingsForm
            hasPasswordProvider
            initial={{
              name: user?.name ?? "",
              email: user?.email ?? "",
              defaultArchitecture:
                settings?.defaultArchitecture ?? "block_theme",
              exportReadyEmails: settings?.exportReadyEmails ?? true,
              productUpdates: settings?.productUpdates ?? true
            }}
          />

          <Card>
            <div className="flex items-center gap-2">
              <UserCircle2 size={16} className="text-bs-accent" />
              <h2 className="text-lg font-semibold text-bs-text-primary">
                Default export package
              </h2>
            </div>
            <p className="mt-3 text-sm text-bs-text-secondary">
              Export packaging is configured per project on the Export tab.
            </p>
            <Button asChild className="mt-4" variant="ghost">
              <Link href="/app">Open projects</Link>
            </Button>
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
              {connectedAccounts.map(({ name, icon: Icon }) => (
                <div
                  key={name}
                  className="flex items-center justify-between gap-3 rounded-bs border border-bs-border bg-bs-surface-1 p-3"
                >
                  <div className="flex items-center gap-2">
                    <Icon size={15} className="text-bs-accent" />
                    <span className="text-sm text-bs-text-primary">{name}</span>
                  </div>
                  {name === "GitHub" ? (
                    <Button asChild size="sm" variant="ghost">
                      <Link href="/api/github/connect">Connect</Link>
                    </Button>
                  ) : (
                    <Badge>Connected</Badge>
                  )}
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
            <p className="mt-3 text-sm text-bs-text-secondary">
              Email preferences are saved with your profile settings above.
            </p>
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
