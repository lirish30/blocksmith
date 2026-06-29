import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { AlertTriangle, Loader2, Sparkles } from "lucide-react";
import { Button, Card, Progress } from "@blocksmith/ui";

export function EmptyState({
  icon: Icon = Sparkles,
  title,
  description,
  action
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: { label: string; href: string };
}) {
  return (
    <Card className="flex min-h-44 flex-col items-center justify-center text-center">
      <div className="flex size-10 items-center justify-center rounded-bs-full border border-bs-border bg-bs-surface-3 text-bs-accent">
        <Icon size={18} />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-bs-text-primary">
        {title}
      </h2>
      <p className="mt-2 max-w-md text-sm text-bs-text-secondary">
        {description}
      </p>
      {action ? (
        <Button asChild className="mt-4" variant="primary">
          <Link href={action.href}>{action.label}</Link>
        </Button>
      ) : null}
    </Card>
  );
}

export function LoadingState({
  title = "Working",
  description = "Blocksmith is preparing the next state.",
  progress = 42
}: {
  title?: string;
  description?: string;
  progress?: number;
}) {
  return (
    <Card className="mx-auto max-w-lg">
      <div className="flex items-start gap-3">
        <Loader2 className="mt-1 animate-spin text-bs-accent" size={18} />
        <div className="flex-1">
          <h1 className="text-lg font-semibold text-bs-text-primary">
            {title}
          </h1>
          <p className="mt-1 text-sm text-bs-text-secondary">{description}</p>
          <Progress className="mt-4" value={progress} />
          <div className="mt-3 grid grid-cols-5 gap-2 text-center text-xs text-bs-text-muted">
            {["Plan", "Design", "Build", "Review", "Export"].map((phase) => (
              <span key={phase}>{phase}</span>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

export function ErrorState({
  title,
  description,
  retryHref = "/app"
}: {
  title: string;
  description: string;
  retryHref?: string;
}) {
  return (
    <Card className="mx-auto max-w-lg border-bs-danger/40 bg-bs-surface-2">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-1 text-bs-danger" size={18} />
        <div>
          <h1 className="text-lg font-semibold text-bs-text-primary">
            {title}
          </h1>
          <p className="mt-1 text-sm text-bs-text-secondary">{description}</p>
          <div className="mt-4 flex gap-2">
            <Button asChild variant="primary">
              <Link href={retryHref}>Retry</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/docs">Open help</Link>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function UpgradeNotice({
  title,
  description,
  href = "/app/billing?reason=gated_feature&feature=white_label_preview"
}: {
  title: string;
  description: string;
  href?: string;
}) {
  return (
    <Card className="border-bs-accent-tint-border bg-bs-accent-tint-fill">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-md font-semibold text-bs-text-primary">{title}</p>
          <p className="mt-1 text-sm text-bs-text-secondary">{description}</p>
        </div>
        <Button asChild variant="primary">
          <Link href={href}>View billing</Link>
        </Button>
      </div>
    </Card>
  );
}
