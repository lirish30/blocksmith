import Link from "next/link";
import { BookOpen, FileArchive, ShieldCheck } from "lucide-react";
import { Button, Card } from "@blocksmith/ui";

const guides = [
  {
    title: "Create your first WordPress theme",
    icon: BookOpen,
    copy: "Brief intake, three directions, preview, QA, and export."
  },
  {
    title: "Client preview and approval",
    icon: ShieldCheck,
    copy: "Issue signed view-only links, collect comments, and capture approval."
  },
  {
    title: "Export package contents",
    icon: FileArchive,
    copy: "Theme ZIP, child theme ZIP, install guide, editor guide, QA report, and tokens."
  }
];

export default function DocsPage() {
  return (
    <main className="min-h-screen bg-bs-bg px-5 py-10 text-bs-text-primary">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-md font-semibold">
          Blocksmith
        </Link>
        <section className="py-14">
          <p className="text-xs uppercase tracking-[0.08em] text-bs-accent-light">
            Docs & help
          </p>
          <h1 className="mt-4 text-4xl font-light">Launch-ready help center</h1>
          <p className="mt-4 max-w-2xl text-md text-bs-text-secondary">
            Practical docs for freelancers shipping native WordPress themes with
            Blocksmith.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {guides.map(({ title, icon: Icon, copy }) => (
              <Card key={title}>
                <Icon className="text-bs-accent" size={18} />
                <h2 className="mt-4 text-md font-semibold">{title}</h2>
                <p className="mt-2 text-sm text-bs-text-secondary">{copy}</p>
              </Card>
            ))}
          </div>
          <Button asChild className="mt-8" variant="primary">
            <Link href="/app/new">Start a project</Link>
          </Button>
        </section>
      </div>
    </main>
  );
}
