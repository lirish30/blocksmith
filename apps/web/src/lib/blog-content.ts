export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  body: string;
};

export const blogPosts: BlogPost[] = [
  {
    slug: "why-native-block-themes-win",
    title: "Why native block themes still win for client ownership",
    excerpt:
      "Page builders lock clients into subscriptions and shortcodes. Native block themes hand the code back to the client — here's why that matters for handoff.",
    date: "2026-06-20",
    body: `## The ownership problem

Most "AI website builders" generate sites that only run on their platform. The client pays forever, and the freelancer can't hand off anything portable.

Blocksmith is different. Every export is a **native WordPress block theme** — real \`theme.json\`, real FSE templates, real block patterns. No shortcodes, no runtime dependency on a plugin you don't control.

## What you hand the client

- A theme ZIP that installs on any WordPress site
- A companion plugin only when custom post types or fields require it
- An install guide and client editor guide
- A QA report proving the theme meets accessibility and WordPress standards

## Why this matters for repeat business

When the client owns the code, they come back to **you** for the next change — not to a page-builder vendor. You keep the relationship. You keep the client.

> Export the theme. Own the code. Keep the client.`
  },
  {
    slug: "freelancer-handoff-checklist",
    title: "The freelancer handoff checklist for WordPress theme delivery",
    excerpt:
      "A practical checklist for handing off a custom WordPress theme without the usual back-and-forth and support debt.",
    date: "2026-06-15",
    body: `## Before you export

1. Run the Theme Health Score and resolve any failures
2. Confirm the template hierarchy covers every page in the sitemap
3. Verify editor styles so the client sees the design in the block editor
4. Check responsive behavior at mobile, tablet, and desktop widths

## What to include in the handoff

- Theme ZIP (and child theme ZIP if you used one)
- Companion plugin ZIP (if applicable)
- Install guide with step-by-step instructions
- Client editor guide explaining how to update content
- QA report with scores and resolved issues

## After handoff

Set expectations for the first 30 days. Offer a small support window, then move to a maintenance retainer. The clean export makes this easy — the client isn't trapped, and neither are you.`
  },
  {
    slug: "scoping-plugin-boundaries",
    title: "How to scope plugin boundaries before a theme build",
    excerpt:
      "Deciding what belongs in the theme versus a companion plugin prevents lock-in and makes future maintenance cleaner.",
    date: "2026-06-10",
    body: `## The boundary question

A common mistake in custom WordPress theme delivery is putting everything in the theme — including custom post types, taxonomies, and shortcodes that should survive a theme switch.

## The rule of thumb

- **Theme:** presentation, templates, styles, block patterns, \`theme.json\`
- **Companion plugin:** custom post types, custom fields, data models, integrations that must survive a theme switch
- **Third-party plugins:** functionality the client already uses (WooCommerce, forms, SEO)

## How Blocksmith helps

Blocksmith's Boundary Advisor flags when a feature belongs in a plugin and generates the companion plugin alongside the theme. The export package keeps them separate so the client can update either independently.`
  }
];

export function getPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}
