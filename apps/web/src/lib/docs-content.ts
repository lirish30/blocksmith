export type DocGuide = {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
};

export const docGuides: DocGuide[] = [
  {
    slug: "create-your-first-theme",
    title: "Create your first WordPress theme",
    excerpt:
      "Brief intake, three directions, preview, QA, and export — the full magic moment in under 10 minutes.",
    body: `## 1. Start a project

From the dashboard, click **New project**. Paste your client brief — the more detail, the better. You can also import a Figma file or upload screenshots.

## 2. Pick a direction

Blocksmith proposes three design directions based on your brief. Each includes a palette, typography, and component choices. Pick the one closest to your client's brand.

## 3. Generate and preview

Click **Generate**. Blocksmith builds a native block theme and boots it in WordPress Playground right in your browser. Navigate the pages, inspect sections, and approve what you like.

## 4. Refine by chat

Use the chat sidebar to request changes — "make the hero darker", "add a testimonials section", "switch the font to a serif". Blocksmith applies the revision and shows you a diff.

## 5. Run QA

Open the **QA** tab to see the Theme Health Score across design, accessibility, performance, SEO, and WordPress standards. Click **Fix** on any flagged issue to apply a revision.

## 6. Export

Open the **Export** tab. Download the theme ZIP, companion plugin (if any), install guide, client editor guide, and QA report. Hand the package to your client.`
  },
  {
    slug: "client-preview-and-approval",
    title: "Client preview and approval",
    excerpt:
      "Issue signed view-only links, collect comments, and capture approval without giving the client edit access.",
    body: `## Share a preview link

In the builder top bar, click **Share preview**. Blocksmith creates a signed, expiring link that loads the live theme in WordPress Playground — no login required for your client.

## What the client sees

The client sees the theme running on a real WordPress site. They can navigate pages but cannot edit or export. The link expires automatically.

## Collecting approval

Send the link with a note asking for approval or specific feedback. When the client approves, export the final theme version and deliver the handoff package.`
  },
  {
    slug: "export-package-contents",
    title: "Export package contents",
    excerpt:
      "Theme ZIP, child theme ZIP, install guide, editor guide, QA report, and tokens — what's in every export.",
    body: `## Theme ZIP

The native WordPress block theme. Contains \`theme.json\`, FSE templates, parts, patterns, \`style.css\`, \`functions.php\`, and assets. Installs on any WordPress 6.0+ site.

## Companion plugin ZIP

Included only when the build requires custom post types, custom fields, or data integrations. Keeps data models separate from presentation so they survive a theme switch.

## Child theme ZIP

Optional. Use when the client wants a safe layer for future customizations without editing the parent theme.

## Install guide

Step-by-step instructions for installing the theme (and plugin) on a WordPress site. Written for non-developers.

## Client editor guide

Explains how the client updates content using the WordPress block editor — pages, posts, patterns, and global styles.

## QA report

The Theme Health Score breakdown with all checks and resolved issues. Proof of quality for the handoff.

## Design tokens

A \`tokens.json\` file with the palette, typography, and spacing values — useful for design system continuity.`
  }
];

export function getGuide(slug: string): DocGuide | undefined {
  return docGuides.find((g) => g.slug === slug);
}
