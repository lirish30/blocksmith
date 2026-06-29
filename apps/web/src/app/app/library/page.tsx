import Link from "next/link";
import { Library, Search } from "lucide-react";
import { Button, Card, Input } from "@blocksmith/ui";
import { AccountShell } from "@/components/account-shell";
import { EmptyState, UpgradeNotice } from "@/components/system-state";

const packs = [
  "Local services starter",
  "Editorial portfolio",
  "Professional services authority",
  "Restaurant launch set"
];

export default function LibraryPage() {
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
        {packs.map((pack) => (
          <Card key={pack}>
            <Library className="text-bs-accent" size={18} />
            <h2 className="mt-4 text-md font-semibold text-bs-text-primary">
              {pack}
            </h2>
            <p className="mt-2 text-sm text-bs-text-secondary">
              Curated recipes and sections constrained for native WordPress
              theme output.
            </p>
            <Button className="mt-4 w-full" variant="ghost">
              Preview pack
            </Button>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <EmptyState
          title="No private agency patterns yet"
          description="Save approved heroes, footers, project grids, and brand systems from completed client work."
          action={{ label: "Open projects", href: "/app" }}
        />
        <UpgradeNotice
          title="Agency private library"
          description="Private shared libraries and white-label preview branding unlock on Agency."
          href="/app/billing?reason=gated_feature&feature=team_brand"
        />
      </div>
    </AccountShell>
  );
}
