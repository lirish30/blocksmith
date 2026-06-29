import Link from "next/link";
import {
  CreditCard,
  FolderKanban,
  Library,
  Settings,
  Users
} from "lucide-react";
import { Badge, Button } from "@blocksmith/ui";
import { usageSummary } from "@/lib/billing-data";

const nav = [
  { label: "Projects", href: "/app", icon: FolderKanban },
  { label: "Library", href: "/app/library", icon: Library },
  { label: "Team", href: "/app/team", icon: Users },
  { label: "Billing", href: "/app/billing", icon: CreditCard },
  { label: "Account", href: "/app/account", icon: Settings }
];

export function AccountShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bs-bg text-bs-text-primary">
      <header className="flex h-11 items-center justify-between border-b border-bs-border bg-bs-bg-header px-4">
        <div className="flex items-center gap-3">
          <Link href="/app" className="text-md font-semibold">
            Blocksmith
          </Link>
          <Badge>{usageSummary.planLabel}</Badge>
        </div>
        <nav className="flex items-center gap-2 text-sm text-bs-text-secondary">
          <Link href="/app/billing">
            {usageSummary.generations.used} / {usageSummary.generations.limit}{" "}
            credits
          </Link>
          <div className="group relative">
            <button
              className="size-7 rounded-bs-full border border-bs-border bg-bs-surface-3 text-xs font-semibold"
              type="button"
              aria-label="Account menu"
            >
              LI
            </button>
            <div className="invisible absolute right-0 top-8 z-10 grid w-36 gap-1 rounded-bs-lg border border-bs-border bg-bs-bg-header p-2 opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition group-hover:visible group-hover:opacity-100">
              {["Account", "Billing", "Team", "Help", "Log out"].map((item) => (
                <Link
                  key={item}
                  href={
                    item === "Log out"
                      ? "/login"
                      : item === "Help"
                        ? "/docs"
                        : `/app/${item.toLowerCase()}`
                  }
                  className="rounded-bs px-2 py-1.5 text-sm hover:bg-bs-surface-3"
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>
        </nav>
      </header>
      <div className="grid min-h-[calc(100vh-44px)] grid-cols-[220px_1fr]">
        <aside className="border-r border-bs-border p-3">
          <nav className="grid gap-1">
            {nav.map(({ label, href, icon: Icon }) => (
              <Button
                key={href}
                asChild
                variant="ghost"
                className="justify-start"
              >
                <Link href={href}>
                  <Icon size={14} /> {label}
                </Link>
              </Button>
            ))}
          </nav>
        </aside>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
