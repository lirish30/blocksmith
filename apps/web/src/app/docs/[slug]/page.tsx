import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@blocksmith/ui";
import { docGuides, getGuide } from "@/lib/docs-content";

export function generateStaticParams() {
  return docGuides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  return {
    title: guide ? `${guide.title} — Blocksmith Docs` : "Not found"
  };
}

export default async function DocGuidePage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  return (
    <main className="min-h-screen bg-bs-bg px-5 py-10 text-bs-text-primary">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="text-md font-semibold">
          Blocksmith
        </Link>
        <article className="py-14">
          <Link href="/docs" className="text-sm text-bs-accent hover:underline">
            ← Back to docs
          </Link>
          <h1 className="mt-6 text-3xl font-light">{guide.title}</h1>
          <div className="prose prose-invert mt-8 max-w-none text-sm leading-7 text-bs-text-secondary">
            {guide.body.split("\n").map((line, i) => {
              if (line.startsWith("## ")) {
                return (
                  <h2
                    key={i}
                    className="mt-8 text-lg font-semibold text-bs-text-primary"
                  >
                    {line.replace("## ", "")}
                  </h2>
                );
              }
              if (line.startsWith("- ")) {
                return (
                  <li key={i} className="ml-4">
                    {line.replace("- ", "")}
                  </li>
                );
              }
              if (line.trim() === "") {
                return <br key={i} />;
              }
              return (
                <p key={i} className="mt-3">
                  {line}
                </p>
              );
            })}
          </div>
          <div className="mt-10">
            <Button asChild variant="primary">
              <Link href="/app/new">Start a project</Link>
            </Button>
          </div>
        </article>
      </div>
    </main>
  );
}
