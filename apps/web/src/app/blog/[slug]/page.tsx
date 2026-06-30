import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@blocksmith/ui";
import { blogPosts, getPost } from "@/lib/blog-content";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  return {
    title: post ? `${post.title} — Blocksmith` : "Not found"
  };
}

export default async function BlogPostPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <main className="min-h-screen bg-bs-bg px-5 py-10 text-bs-text-primary">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="text-md font-semibold">
          Blocksmith
        </Link>
        <article className="py-14">
          <Link href="/blog" className="text-sm text-bs-accent hover:underline">
            ← Back to blog
          </Link>
          <p className="mt-6 text-xs uppercase tracking-[0.08em] text-bs-accent-light">
            {new Date(post.date).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric"
            })}
          </p>
          <h1 className="mt-3 text-3xl font-light">{post.title}</h1>
          <div className="prose prose-invert mt-8 max-w-none text-sm leading-7 text-bs-text-secondary">
            {post.body.split("\n").map((line, i) => {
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
              if (line.startsWith("> ")) {
                return (
                  <blockquote
                    key={i}
                    className="border-l-2 border-bs-accent pl-4 italic text-bs-text-secondary"
                  >
                    {line.replace("> ", "")}
                  </blockquote>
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
              <Link href="/signup">Try Blocksmith free</Link>
            </Button>
          </div>
        </article>
      </div>
    </main>
  );
}
