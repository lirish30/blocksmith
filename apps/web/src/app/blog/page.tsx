import Link from "next/link";
import { Card } from "@blocksmith/ui";

const posts = [
  "Why native block themes still win for client ownership",
  "The freelancer handoff checklist for WordPress theme delivery",
  "How to scope plugin boundaries before a theme build"
];

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-bs-bg px-5 py-10 text-bs-text-primary">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-md font-semibold">
          Blocksmith
        </Link>
        <section className="py-14">
          <p className="text-xs uppercase tracking-[0.08em] text-bs-accent-light">
            Blog
          </p>
          <h1 className="mt-4 text-4xl font-light">
            WordPress theme studio notes
          </h1>
          <div className="mt-8 space-y-3">
            {posts.map((post) => (
              <Card key={post}>
                <p className="text-md font-semibold">{post}</p>
                <p className="mt-2 text-sm text-bs-text-secondary">
                  Launch article stub with the final route, metadata target, and
                  editorial topic defined.
                </p>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
