import Link from "next/link";
import { Button } from "@blocksmith/ui";

export const metadata = {
  title: "About Blocksmith",
  description:
    "Blocksmith is a chat-first AI WordPress theme studio for freelancers and small agencies."
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-20">
      <p className="text-xs uppercase tracking-[0.08em] text-bs-text-muted">
        About
      </p>
      <h1 className="mt-3 text-3xl font-semibold text-bs-text-primary">
        We build for the people who build WordPress.
      </h1>
      <div className="mt-8 space-y-5 text-sm leading-7 text-bs-text-secondary">
        <p>
          Blocksmith exists because building custom WordPress themes for clients
          is still one of the most skilled, tedious, and undervalued things a
          freelancer can do. A proper block theme — with real{" "}
          <code className="font-mono text-bs-text-primary">theme.json</code>,
          correct template hierarchy, semantic patterns, and a delivered install
          guide — takes days to do well.
        </p>
        <p>
          We built an AI studio that does the scaffolding, not the shortcuts.
          You paste a client brief. You pick a direction. You refine by chat.
          You export a theme your name is on. Blocksmith writes no page-builder
          lock-in, no mystery shortcodes — just native WordPress that you own
          and can hand off.
        </p>
        <p>
          <strong className="text-bs-text-primary">The promise:</strong> Build a
          custom WordPress theme 5× faster without surrendering ownership to a
          page builder. Export the theme. Own the code. Keep the client.
        </p>
        <p>
          We are a small team of WordPress developers and engineers. If you find
          a bug, have a feature request, or want to say hello, reach out at{" "}
          <a
            href="mailto:hello@blocksmith.ai"
            className="text-bs-accent hover:underline"
          >
            hello@blocksmith.ai
          </a>
          .
        </p>
      </div>
      <div className="mt-10 flex gap-4">
        <Button asChild variant="primary">
          <Link href="/signup">Start for free</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/docs">Read the docs</Link>
        </Button>
      </div>
    </main>
  );
}
