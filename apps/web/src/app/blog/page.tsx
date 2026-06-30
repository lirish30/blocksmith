import Link from "next/link";
import { Card } from "@blocksmith/ui";
import { blogPosts } from "@/lib/blog-content";

export const metadata = {
  title: "Blog — Blocksmith",
  description:
    "WordPress theme studio notes for freelancers and agencies shipping native block themes."
};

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
            {blogPosts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`}>
                <Card className="transition hover:bg-bs-surface-3">
                  <p className="text-md font-semibold">{post.title}</p>
                  <p className="mt-1 text-xs text-bs-text-muted">
                    {new Date(post.date).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric"
                    })}
                  </p>
                  <p className="mt-2 text-sm text-bs-text-secondary">
                    {post.excerpt}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
