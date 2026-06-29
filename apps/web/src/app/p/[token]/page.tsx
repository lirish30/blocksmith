import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Eye,
  MessageSquare,
  Monitor,
  Smartphone,
  Tablet
} from "lucide-react";
import { Badge, Button, Card } from "@blocksmith/ui";
import { db } from "@blocksmith/db";

const viewportControls = [
  { label: "Desktop", icon: Monitor },
  { label: "Tablet", icon: Tablet },
  { label: "Mobile", icon: Smartphone }
] as const;

export default async function ClientPreviewPage({
  params
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const shareToken = await db.shareToken.findUnique({
    where: { token },
    include: {
      project: {
        include: {
          brief: true,
          versions: { orderBy: { version: "desc" }, take: 1 }
        }
      }
    }
  });

  if (!shareToken || shareToken.isRevoked) {
    notFound();
  }

  // Increment view count (fire-and-forget)
  void db.shareToken
    .update({
      where: { id: shareToken.id },
      data: { viewCount: { increment: 1 } }
    })
    .catch(() => null);

  const expired = shareToken.expiresAt < new Date();
  const project = shareToken.project;

  if (expired) {
    const expiresAt = shareToken.expiresAt.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
    return (
      <main className="flex min-h-screen items-center justify-center bg-bs-bg p-6 text-bs-text-primary">
        <Card className="max-w-lg text-center">
          <Clock className="mx-auto text-bs-warning" size={28} />
          <h1 className="mt-4 text-xl font-semibold">Preview link expired</h1>
          <p className="mt-2 text-sm text-bs-text-secondary">
            This client preview expired on {expiresAt}. Ask the project owner to
            issue a fresh signed link.
          </p>
          <Button asChild className="mt-5" variant="ghost">
            <Link href="/">Open Blocksmith</Link>
          </Button>
        </Card>
      </main>
    );
  }

  const expiresAt = shareToken.expiresAt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  return (
    <main className="min-h-screen bg-bs-bg text-bs-text-primary">
      <header className="flex h-14 items-center justify-between border-b border-bs-border bg-bs-bg-header px-4">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-bs-text-muted">
            Client preview
          </p>
          <h1 className="text-md font-semibold">{project.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge>View only</Badge>
          <Badge>Expires {expiresAt}</Badge>
          <Link href="/" className="text-sm text-bs-accent-light">
            Built with Blocksmith
          </Link>
        </div>
      </header>

      <div className="grid min-h-[calc(100vh-56px)] grid-cols-[1fr_320px]">
        <section className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex gap-2">
              {viewportControls.map(({ label, icon: Icon }) => (
                <Button
                  key={label}
                  variant={label === "Desktop" ? "tab" : "ghost"}
                  data-active={label === "Desktop"}
                  size="sm"
                >
                  <Icon size={14} /> {label}
                </Button>
              ))}
            </div>
            <Button variant="primary" size="sm">
              <CheckCircle2 size={14} /> Approve theme
            </Button>
          </div>

          {project.versions[0] ? (
            <div className="h-[calc(100vh-132px)] overflow-hidden rounded-bs-lg border border-bs-border">
              {/* WordPress Playground will be wired here once the preview URL is stored on ThemeVersion */}
              <div className="flex h-full flex-col items-center justify-center bg-bs-surface-1 text-bs-text-muted">
                <p className="text-sm">
                  Preview ready —{" "}
                  {project.versions[0].label ??
                    `v${project.versions[0].version}`}
                </p>
                <p className="mt-2 text-xs">
                  WordPress Playground iframe will load here.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex h-[calc(100vh-132px)] items-center justify-center rounded-bs-lg border border-bs-border bg-bs-surface-1">
              <p className="text-sm text-bs-text-muted">
                No theme generated yet for this project.
              </p>
            </div>
          )}
        </section>

        <aside className="border-l border-bs-border p-4">
          <div className="flex items-center gap-2">
            <Eye className="text-bs-accent" size={15} />
            <h2 className="text-md font-semibold">{project.name}</h2>
          </div>
          <p className="mt-2 text-sm text-bs-text-secondary">
            Leave comments for the builder. Editing and export are disabled on
            public preview links.
          </p>

          <Card className="mt-4">
            <div className="flex items-center gap-2 text-bs-accent-light">
              <MessageSquare size={15} />
              <p className="text-sm font-medium">Add comment</p>
            </div>
            <div className="mt-3 min-h-24 rounded-bs border border-bs-border bg-bs-surface-1 p-3 text-sm text-bs-text-muted">
              Comment composer ready. Submissions attach to this signed preview
              token.
            </div>
            <Button className="mt-3 w-full" variant="ghost">
              Save comment
            </Button>
          </Card>
        </aside>
      </div>
    </main>
  );
}
