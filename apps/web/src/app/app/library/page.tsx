import Link from "next/link";
import { Library, Search } from "lucide-react";
import { Button, Card, Input } from "@blocksmith/ui";
import { AccountShell } from "@/components/account-shell";
import { EmptyState, UpgradeNotice } from "@/components/system-state";
import { getAuthContext } from "@/lib/auth-helpers";
import { db } from "@blocksmith/db";

// Curated starter packs — these are vetted recipes shipped with the product,
// not fabricated user data. They are always available.
const starterPacks = [
  "Local services starter",
  "Editorial portfolio",
  "Professional services authority",
  "Restaurant launch set"
];

export default async function LibraryPage() {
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

  const savedComponents = await db.component.findMany({
    where: { teamId: ctx.teamId },
    orderBy: { updatedAt: "desc" }
  });

  return (
    <AccountShell>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-bs-text-muted">
            Global library
          </p>
          <h1 className="mt-2 text-xl font-semibold">
            Starters, patterns, private assets
          </h1>
          <p className="mt-1 text-sm text-bs-text-secondary">
            Reuse niche packs and agency-owned sections across projects.
          </p>
        </div>
        <Button asChild variant="primary">
          <Link href="/app/new">Use in new project</Link>
        </Button>
      </div>

      <label className="relative mt-6 block">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-bs-text-muted"
          size={14}
        />
        <Input
          className="w-full pl-9"
          placeholder="Search packs and patterns"
        />
      </label>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {starterPacks.map((pack) => (
          <Card key={pack}>
            <Library className="text-bs-accent" size={18} />
            <h2 className="mt-4 text-md font-semibold text-bs-text-primary">
              {pack}
            </h2>
            <p className="mt-2 text-sm text-bs-text-secondary">
              Curated recipes and sections constrained for native WordPress
              theme output.
            </p>
            <Button asChild className="mt-4 w-full" variant="ghost">
              <Link href={`/app/new?starter=${encodeURIComponent(pack)}`}>
                Use pack
              </Link>
            </Button>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {savedComponents.length > 0 ? (
          <Card>
            <h2 className="text-lg font-semibold text-bs-text-primary">
              Saved patterns ({savedComponents.length})
            </h2>
            <div className="mt-4 space-y-2">
              {savedComponents.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-bs border border-bs-border bg-bs-surface-1 p-3 text-sm"
                >
                  <div>
                    <p className="text-bs-text-primary">{c.name}</p>
                    <p className="text-bs-text-muted">{c.category}</p>
                  </div>
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/app/new">Use</Link>
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        ) : (
          <EmptyState
            title="No private agency patterns yet"
            description="Save approved heroes, footers, project grids, and brand systems from completed client work."
            action={{ label: "Open projects", href: "/app" }}
          />
        )}
        <UpgradeNotice
          title="Agency private library"
          description="Private shared libraries and white-label preview branding unlock on Agency."
          href="/app/billing?reason=gated_feature&feature=team_brand"
        />
      </div>
    </AccountShell>
  );
}
