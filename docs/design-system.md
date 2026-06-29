# Blocksmith Design System

> **Single source of truth for the Blocksmith application UI.**
> AI coding agents and engineers MUST conform to this document. Do not invent
> colors, fonts, spacing, or component styles. If a design decision is not
> covered here, pull it from Figma (see [§10 Figma Reference](#10-figma-reference)) or
> ask — do not guess.

> ⚠️ **MANDATORY FOR ALL UI WORK:** Before implementing any screen or component,
> you MUST pull the live Figma design using the Figma MCP tool `get_design_context`
> with the node ID from [§10](#10-figma-reference). Do not rely on this doc
> alone for layout, spacing, copy, or component structure — always verify against
> the source design. Use `/figma-use` skill if available; otherwise call
> `get_design_context` directly. See [§10](#10-figma-reference) for node IDs and
> the exact invocation pattern.

This document describes the **Blocksmith product chrome** (the app shell users
build themes inside). It is **not** the design system of the WordPress themes
Blocksmith generates for customers — those are generated per-project and are a
product _feature_ (see the Styles tab in the [PRD](./PRD.md)). Keep the two
mental models separate:

|                | Blocksmith App UI (this doc)   | Generated theme design system   |
| -------------- | ------------------------------ | ------------------------------- |
| Owner          | Blocksmith engineering         | The AI, per project             |
| Aesthetic      | Dark, dense, precise pro-tool  | Whatever the client brief needs |
| Where it lives | `apps/web` React/Tailwind code | `theme.json` + generated CSS    |

---

## 1. Design Principles

The product spec frames the feel as **"easy on the surface, serious
underneath"** — _Figma Make + Shipper + Pinegrow Lite_. Translate that into UI
rules:

1. **Dark, focused, professional.** This is a tool for paid WordPress
   professionals, not a consumer toy. Near-black canvas, restrained color,
   information-dense but never cluttered.
2. **Content is the hero, chrome recedes.** The live WordPress preview and the
   generated artifacts (palette, code, QA findings) carry the color. The app
   chrome is monochrome + a single blue accent.
3. **Calm density.** Small type (12px base), tight but consistent spacing.
   Everything aligns to the spacing scale. No arbitrary one-off values.
4. **Trust through transparency.** Show progress bars, diffs, file chips, QA
   scores, and confidence warnings rather than hiding the machine.
5. **Never lock the user out of code.** Code, diffs, and `theme.json` are always
   one tab away and use the same monospace treatment everywhere.

---

## 2. Color

Blocksmith chrome is a **monochrome dark UI built from white-on-near-black
opacity layers**, accented by a single blue. Surfaces are translucent white
overlays rather than solid greys — this keeps depth consistent on the dark base.

### 2.1 Base & surfaces

| Token             | Value                    | Usage                                             |
| ----------------- | ------------------------ | ------------------------------------------------- |
| `--bg`            | `#060e12`                | App canvas / root background (blue-black)         |
| `--bg-header`     | `rgba(5,12,16,0.9)`      | Top bar, sticky panels (slightly darker, blurred) |
| `--surface-1`     | `rgba(255,255,255,0.03)` | Lowest cards, input wells                         |
| `--surface-2`     | `rgba(255,255,255,0.04)` | Default card / panel                              |
| `--surface-3`     | `rgba(255,255,255,0.06)` | Raised card, hover row                            |
| `--surface-4`     | `rgba(255,255,255,0.08)` | Active / pressed surface                          |
| `--border`        | `rgba(255,255,255,0.08)` | Default 1px hairline border                       |
| `--border-strong` | `rgba(255,255,255,0.15)` | Emphasized divider                                |

### 2.2 Text (white at opacity)

| Token              | Value                    | Usage                                 |
| ------------------ | ------------------------ | ------------------------------------- |
| `--text-primary`   | `#edeef2`                | Headings, primary labels, key numbers |
| `--text-body`      | `rgba(255,255,255,0.75)` | Body copy                             |
| `--text-secondary` | `rgba(255,255,255,0.65)` | Secondary copy                        |
| `--text-muted`     | `rgba(255,255,255,0.40)` | Muted labels, metadata                |
| `--text-subtle`    | `rgba(255,255,255,0.32)` | Inactive tab labels, captions         |
| `--text-faint`     | `rgba(255,255,255,0.15)` | Breadcrumb slashes, disabled          |
| `--label-caps`     | `rgba(255,255,255,0.32)` | UPPERCASE section eyebrows (tracked)  |

### 2.3 Accent (blue)

| Token                  | Value                                               | Usage                                                  |
| ---------------------- | --------------------------------------------------- | ------------------------------------------------------ |
| `--accent`             | `#5a9ae0`                                           | Primary accent: links, active icons, focus, file chips |
| `--accent-light`       | `#b8cce8`                                           | Active tab text, accent labels on tinted chips         |
| `--accent-deep`        | `#3d72d4`                                           | Gradient start / pressed                               |
| `--accent-gradient`    | `linear-gradient(135deg, #3d72d4 0%, #5090e8 100%)` | Logo mark, primary CTA buttons, send button            |
| `--accent-surface`     | `rgba(90,154,224,0.06)`                             | Subtle accent fill (selected rows)                     |
| `--accent-surface-2`   | `rgba(90,154,224,0.15)`                             | Accent chip / badge background                         |
| `--accent-tint-border` | `rgba(184,204,232,0.20)`                            | Border on accent/active buttons                        |
| `--accent-tint-fill`   | `rgba(184,204,232,0.08)`                            | Fill on active toolbar buttons                         |

### 2.4 Semantic (status)

Used for QA scores, toggles, badges, and progress. Derive these from the same
blue family for "good/in-progress" and add warm tones only for warnings/errors.

| Token          | Value                    | Usage                                                  |
| -------------- | ------------------------ | ------------------------------------------------------ |
| `--success`    | `#3ecf8e`                | Passing checks, "Configured" badge, completed progress |
| `--info`       | `#5a9ae0`                | Informational QA items, in-progress                    |
| `--warning`    | `#e0b15a`                | Warnings (e.g. QA "warn"), confidence flags            |
| `--danger`     | `#e0685a`                | Errors, destructive actions                            |
| `--toggle-on`  | `--accent`               | Enabled plugin/feature toggles                         |
| `--toggle-off` | `rgba(255,255,255,0.15)` | Disabled toggles                                       |

> Score donuts/bars on the QA & Theme Health screens fill with `--accent` and
> shade by band: 90–100 strong blue, 75–89 mid blue, <75 desaturated/warning.

---

## 3. Typography

**Single typeface: [Inter](https://rsms.me/inter/).** The generated _themes_
may use any fonts (e.g. Cormorant Garamond as display in the sample project) —
but the **app chrome is always Inter**. Ship the variable font; use weights
300/400/500/600 only.

| Weight       | Inter style   | Usage                                                |
| ------------ | ------------- | ---------------------------------------------------- |
| 300 Light    | dominant      | Body, secondary labels, breadcrumbs, descriptions    |
| 400 Regular  | —             | Long-form paragraphs, code captions                  |
| 500 Medium   | tabs, buttons | Tab labels, button text, field labels                |
| 600 Semibold | sparingly     | Logotype, card titles, big numbers, section headings |

Monospace (code views, `theme.json`, file chips, field names): use a mono stack
— `"JetBrains Mono", "SF Mono", ui-monospace, monospace`.

### 3.1 Type scale

The app is intentionally **compact**. Sizes in px with paired line-heights:

| Token          | Size / line-height | Usage                                               |
| -------------- | ------------------ | --------------------------------------------------- |
| `text-2xs`     | 9 / 13.5           | Micro-labels inside chips/badges                    |
| `text-xs`      | 10 / 15            | Eyebrows, metadata, table sublabels                 |
| `text-sm`      | 12 / 16            | **Base UI size** — most labels, body, buttons, tabs |
| `text-md`      | 14 / 20            | Card titles, emphasized values, logotype            |
| `text-lg`      | 16 / 24            | Panel/section headings                              |
| `text-xl`      | 20 / 28            | Screen titles (e.g. "Projects CPT")                 |
| `text-2xl`     | 28 / 34            | Big metric numbers (QA category scores)             |
| `text-display` | 48–56              | Theme Health Score number, marketing only           |

Eyebrows/section labels (`GENERATION PROGRESS`, `COLOR PALETTE — EXTRACTED FROM
BRAND ASSETS`) are **uppercase, `text-xs`, `letter-spacing: 0.08em`,
`--label-caps`**.

---

## 4. Spacing, Radius, Elevation

### 4.1 Spacing scale (4px base)

`2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64`

- Most common gaps: **6px** (icon↔label), **8px**, **10px**, **12px**.
- Standard container horizontal padding: **16px**; card inner padding **16–28px**.
- Section vertical rhythm in panels: **24–32px**.

### 4.2 Radius

| Token           | Value   | Usage                                                     |
| --------------- | ------- | --------------------------------------------------------- |
| `--radius-sm`   | 4px     | Inner chips, tiny controls, code-line highlights          |
| `--radius`      | 8px     | **Default** — buttons, tabs, inputs, toggles, small cards |
| `--radius-lg`   | 10px    | Cards, panels, accordion blocks                           |
| `--radius-xl`   | 14–16px | Large feature cards, modals                               |
| `--radius-full` | 9999px  | Avatars, status dots, pills, progress tracks              |

### 4.3 Borders & elevation

- **Hairline borders, not shadows**, define structure: `1px solid --border`.
- Reserve soft shadows for floating elements (menus, modals, the send button
  glow): `0 8px 24px rgba(0,0,0,0.4)`.
- Accent glow on focused/primary: `0 0 0 3px rgba(90,154,224,0.15)`.

---

## 5. Layout — The App Shell

Every in-app screen uses one persistent shell. Tabs only swap the **center
workspace**.

```
┌──────────────────────────────────────────────────────────────────────┐
│ TOP BAR (44px)                                                         │
│  ◀ Home  /  ◆ Blocksmith  /  Interior Design Firm   [Brief Pages …]  │
│                                          ⤴ Share preview   ⬇ Export   │
├───────────────┬──────────────────────────────────────┬────────────────┤
│ LEFT          │ CENTER WORKSPACE                      │ RIGHT          │
│ CHAT SIDEBAR  │ (tab content: Brief / Pages preview / │ CONTEXT PANEL  │
│ ~300px        │  Styles / Components / Plugins / Data │ (optional, per │
│               │  / QA / Export)                       │  tab) ~280px   │
│ [Build Edit   │                                       │                │
│  Explain QA   │                                       │ e.g. theme.json│
│  Export]      │                                       │  preview,      │
│  · messages   │                                       │  Plugin        │
│  · file chips │                                       │  Boundary      │
│  · input box  │                                       │  Advisor,      │
│  · quick acts │                                       │  Export summary│
└───────────────┴──────────────────────────────────────┴────────────────┘
```

- **Top bar** `--bg-header`, 44px, bottom hairline. Left: back-to-Home,
  logo+wordmark, breadcrumb (project name in `--text-subtle`). Center:
  segmented tab nav (Brief · Pages · Styles · Components · Plugins · Data · QA ·
  Export), each = icon + label, active tab gets `--accent-tint-fill` +
  `--accent-tint-border` + `--accent-light` text. Right: "Share preview"
  (ghost) and "Export" (ghost-with-icon) buttons.
- **Left chat sidebar** is persistent across all tabs. Sub-tabs `Build · Edit ·
Explain · QA · Export`. AI messages get a gradient avatar; user messages a
  plain bubble + user glyph. AI can attach **file chips** (e.g.
  `patterns/project-grid.php`, `theme.json`) — accent-bordered, mono, with a
  check icon. Bottom: rounded input "Refine the theme…" with gradient send
  button, plus quick-action links ("Make it more premium", "Show diff",
  "3 alternatives").
- **Right context panel** appears only on tabs that need it (Styles →
  `theme.json` preview; Plugins → Boundary Advisor + "Companion Plugin
  Required" callout; Export → Export Summary + share-with-client). Hidden on
  others.
- **Account menu (avatar)** sits at the right of the top bar on every app
  screen: Account, Billing, Team, Theme, Help, Log out.

**Shell variants:**

- **Project shell** (Builder tabs) — full three-pane with chat, as above.
- **Account shell** (Dashboard, New Project, Account, Billing, Team, Library) —
  same top bar (no project breadcrumb); the left pane is **account nav**
  (Projects · Library · Team · Billing · Account), not chat; center is the
  screen content; no right panel by default.
- **Marketing shell** — top nav (logo · Features · Pricing · Docs · Blog ·
  Log in · **Start free**) + footer (Privacy · Terms · Docs). Same tokens; more
  generous spacing and the hero blue radial glow.
- **Public client shell** (`/p/:token`) — minimal: theme preview + viewport
  toggle + comments/approve; Blocksmith-branded (white-label on Agency+).

See [`screens-and-navigation.md`](./screens-and-navigation.md) for which screen
uses which shell and every link's destination.

---

## 6. Components

All components below are dark-theme, hairline-bordered, `--radius` (8px) unless
noted. Build them as the project's shared primitives (shadcn/ui, restyled).

### 6.1 Buttons

- **Primary** — `--accent-gradient` fill, `#fff`/`--text-primary` text, 8px
  radius, `px-12 py-6`, `text-sm`/Medium. Hover: brighten; focus: accent glow.
- **Ghost / tab** — transparent, `--text-subtle` text, hover →
  `--surface-3`. Active → `--accent-tint-fill` + `--accent-tint-border` +
  `--accent-light`.
- **Icon button** — 28px square, `--radius`, icon at `--text-muted`, hover
  raises surface.
- **Send button** — square ~28px, `--accent-gradient`, up-arrow glyph.

### 6.2 Cards & Panels

- `--surface-2` bg, `1px --border`, `--radius-lg` (10px), inner padding 16–28px.
- Card title `text-md`/Semibold `--text-primary`; supporting copy `text-sm`
  `--text-body`. Optional eyebrow label above.

### 6.3 Accordion (Brief tab — Project Scope, Sitemap, etc.)

- Full-width row, leading icon + `text-md` title, chevron right; expanded body
  in nested cards. Collapsed rows still show the hairline + chevron.

### 6.4 Tabs

- Top nav segmented control (see shell). Also used inside QA as a **filter
  pill row** (`All · Design · WordPress · Accessibility · Performance · SEO ·
Security`) — pills, active = `--surface-4`/accent text.

### 6.5 Progress bars (Brief → Generation Progress; QA score bars)

- Track `--radius-full` `--surface-3`; fill `--accent` (or gradient). Right-
  aligned `%` in `text-xs` `--text-muted`. Used for Plan/Design/Build/Review/
  Export status.

### 6.6 Toggle / Switch (Plugins tab)

- Pill track, knob `--radius-full`. On = `--accent` track; off =
  `--toggle-off`. Paired with a "Configured" badge when active.

### 6.7 Badges & chips

- **Status badge** ("Active", "Configured") — `--accent-surface-2` bg,
  `--accent-light` text, `text-2xs`, `--radius-full`, `px-8 py-2`.
- **Tag chip** ("Data", "Forms", "SEO", "→ companion plugin") — `--surface-3`
  bg, `--text-muted`, `--radius-sm`.
- **File chip** — mono `text-xs`, `--accent` text, accent hairline, check icon.

### 6.8 Tables (Data tab — CPT field lists)

- Header row UPPERCASE `text-xs` `--label-caps`; body rows separated by
  hairlines, hover → `--surface-3`. Columns: Field name (mono) · Type · Required
  (Required = `--accent-light`, Optional = `--text-muted`) · gear action.

### 6.9 Swatches (Styles tab — generated palette)

- Color tile (full-bleed sample), label below (`text-sm` `--text-primary`) +
  hex (`text-xs` mono `--text-muted`). 4-up grid. **These render the generated
  theme's colors, not app tokens.**

### 6.10 Pattern/Component cards (Components tab)

- Thumbnail (16:9 preview image) + title + meta, hover lifts surface + accent
  border. Grid of reusable WordPress sections.

### 6.11 Score display (QA + Theme Health)

- Big number `text-2xl`/`text-display`, `--text-primary`, with "/100" in
  `--text-muted`; category cards each show icon + label + score + thin bar.

### 6.12 Inputs

- `--surface-1` well, `1px --border`, `--radius`, `text-sm`, placeholder
  `--text-subtle`. Focus → accent glow + `--accent` border.

### 6.13 Code / diff view

- Mono, `--surface-1`, line numbers `--text-faint`; diff additions on faint
  green tint, deletions faint red. Used by the `theme.json` preview panel and
  "Show diff".

### 6.14 Project card (Dashboard / Project Library)

- `--surface-2`, `--radius-lg`, hairline; 16:9 theme thumbnail on top, then
  client+project name (`text-md` `--text-primary`), architecture badge, status
  pill, Theme Health Score chip, last-edited (`text-xs` `--text-muted`). Hover
  lifts surface + accent border. Top-right overflow (`⋯`) → menu.

### 6.15 Pricing card (marketing + Billing)

- Plan name, price, feature list with check icons, CTA button (primary on the
  recommended plan, ghost otherwise). Recommended plan gets `--accent-tint-
border` + subtle accent glow.

### 6.16 Usage meter (Billing, Dashboard)

- Label + `current / limit`, `--radius-full` track, `--accent` fill; turns
  `--warning` near limit, `--danger` at limit (drives upgrade prompts).

### 6.17 Modal / Dialog (confirm, upgrade, share, invite)

- Centered, `--surface-2` over a `rgba(0,0,0,0.5)` scrim, `--radius-xl`, soft
  shadow; title + body + actions (primary right). Destructive confirm uses a
  `--danger` primary. Use shadcn `dialog`/`alert-dialog`.

### 6.18 Toast (sonner)

- Bottom-right, `--surface-3`, hairline, `--radius`, leading status icon
  (success/error/info). Auto-dismiss; used for saves, exports, copies, invites.

### 6.19 Empty state

- Centered icon + `text-lg` title + `text-sm` `--text-muted` line + primary
  action. One per list (projects, components, CPTs, QA issues, team, invoices).

### 6.20 Skeleton / loading

- `--surface-3` shimmer blocks matching the target layout; pair with per-phase
  generation progress (never a frozen screen during async jobs).

### 6.21 Stepper / wizard (New Project)

- Numbered step rail (active = `--accent`, done = `--success` check, upcoming =
  `--text-subtle`); Back/Next footer; Next disabled until the step validates.

---

## 7. Iconography

- Thin line icons, ~14–16px, stroke ~1.5, color `--text-muted` default /
  `--accent` when active. Recommend **Lucide** (matches the line style in the
  designs). Status dots are filled circles in semantic colors.

## 8. Motion

- Subtle and fast. Transitions 120–200ms ease-out. Tab/panel swaps: 150ms fade
  - 4px slide. Progress bars animate width. Hover states 120ms. Respect
    `prefers-reduced-motion`. The marketing/landing page may use a larger blue
    radial glow behind the hero — in-app, keep glows to focus rings only.

## 9. Accessibility

- The app itself must hit WCAG AA: body text contrast ≥ 4.5:1 (note `--text-
muted` at 0.40 is borderline — only use for non-essential metadata, never for
  primary reading content).
- Visible focus ring (accent glow) on all interactive elements; full keyboard
  nav; semantic landmarks for the three-pane shell; toggles are real
  checkboxes/switches with labels. (Blocksmith _sells_ accessibility QA — the
  app must model it.)

---

## 10. Figma Reference

**Design file:** `Blocksmith` · file key `fhR71wRQ2YOlD9xDuFxOhf`
[Open in Figma](https://www.figma.com/design/fhR71wRQ2YOlD9xDuFxOhf/Blocksmith?node-id=0-1)

**Interactive prototype (Figma Make):** key `Ns40tnDeSbf4yyxcRpXMWA`
[Open prototype](https://www.figma.com/make/Ns40tnDeSbf4yyxcRpXMWA/Homepage-and-Screen-Designs?fullscreen=1).
The prototype renders only the marketing landing and the 9 Builder tabs — the
**account-level screens (auth, dashboard, new project, account, billing, team,
client preview) are not designed yet**; design them to the tokens here and the
specs in [`screens-and-navigation.md`](./screens-and-navigation.md).

---

### 10.1 Mandatory Figma-first workflow for all UI implementation

**Before writing a single line of component code for any designed screen, you
MUST pull the live design from Figma.** Tokens in §2–§4 set the vocabulary; the
Figma frames are the ground truth for layout proportions, exact copy,
component composition, spacing values, and interactive states.

**Step 1 — Load the Figma MCP skill** (if not already loaded):

```
/figma-use
```

Or, if using the Figma MCP directly without the skill, ensure the
`get_design_context` tool is available from the
`mcp__1406495a-7713-4fb5-880c-8751683d36ff` server.

**Step 2 — Pull the design context** for the screen you are building:

```
get_design_context(
  fileKey: "fhR71wRQ2YOlD9xDuFxOhf",
  nodeId: "<node ID from the table below>",
  clientLanguages: "typescript",
  clientFrameworks: "react,next.js,tailwind"
)
```

This returns reference code, a screenshot, and component metadata. Adapt the
reference code to the project's file structure and token layer — do not copy
it verbatim.

**Step 3 — Take a screenshot to verify** any Figma-driven implementation:

```
get_screenshot(
  fileKey: "fhR71wRQ2YOlD9xDuFxOhf",
  nodeId: "<node ID>"
)
```

Compare the live render to your implementation in the browser before marking
the task done.

---

### 10.2 Screen node IDs

All screens live on **Page 1** (`0:1`) of the design file. One page, all frames:

| Screen                                 | Node ID  | Figma URL (direct)                                                                    | What it shows                                             |
| -------------------------------------- | -------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| **Landing / marketing homepage**       | `1:2`    | [Open](https://www.figma.com/design/fhR71wRQ2YOlD9xDuFxOhf/Blocksmith?node-id=1-2)    | Dark hero + blue glow, features, how-it-works, pricing    |
| **App — Pages (Build / live preview)** | `1:1290` | [Open](https://www.figma.com/design/fhR71wRQ2YOlD9xDuFxOhf/Blocksmith?node-id=1-1290) | Default Builder: live WP preview in center, chat sidebar  |
| **App — Theme Health Score**           | `1:4457` | [Open](https://www.figma.com/design/fhR71wRQ2YOlD9xDuFxOhf/Blocksmith?node-id=1-4457) | Health score panel surfaced in Build variant              |
| **App — Brief**                        | `1:1721` | [Open](https://www.figma.com/design/fhR71wRQ2YOlD9xDuFxOhf/Blocksmith?node-id=1-1721) | Project info, generation progress, scope accordions       |
| **App — Styles**                       | `1:2080` | [Open](https://www.figma.com/design/fhR71wRQ2YOlD9xDuFxOhf/Blocksmith?node-id=1-2080) | Color palette, contrast check, theme.json right panel     |
| **App — Components**                   | `1:2388` | [Open](https://www.figma.com/design/fhR71wRQ2YOlD9xDuFxOhf/Blocksmith?node-id=1-2388) | Pattern/section library card grid                         |
| **App — Plugins**                      | `1:2803` | [Open](https://www.figma.com/design/fhR71wRQ2YOlD9xDuFxOhf/Blocksmith?node-id=1-2803) | Plugin toggles, Configured badges, Boundary Advisor panel |
| **App — Data**                         | `1:3175` | [Open](https://www.figma.com/design/fhR71wRQ2YOlD9xDuFxOhf/Blocksmith?node-id=1-3175) | CPT list, ACF field table, schema recommendation          |
| **App — QA**                           | `1:3504` | [Open](https://www.figma.com/design/fhR71wRQ2YOlD9xDuFxOhf/Blocksmith?node-id=1-3504) | Score cards (6 categories), filterable issue list, Fix    |
| **App — Export**                       | `1:3981` | [Open](https://www.figma.com/design/fhR71wRQ2YOlD9xDuFxOhf/Blocksmith?node-id=1-3981) | Export packages, generated docs, export summary, share    |

Screens **not yet in Figma** (auth, dashboard, new project, account, billing,
team, client preview) must be built to this design system's tokens. Once
designed, add their node IDs here.

---

### 10.3 Design token source of truth

No Figma **variables** are defined in the file — the tokens in §2–§4 were
extracted from the rendered design. When implementing:

- Encode §2–§4 as CSS custom properties in `apps/web/app/globals.css` and as
  Tailwind `theme.extend` config.
- Treat **this document** as canonical for token values; use Figma for layout,
  exact copy, spacing, and component structure.
- The Figma frames are authored at `1443 × 706px` for app screens (a slightly
  scaled viewport); **round fractional pixel values** to the spacing scale in §4
  rather than copying them verbatim.

---

## 11. Implementation notes for agents

- **Always start from Figma.** See [§10.1](#101-mandatory-figma-first-workflow-for-all-ui-implementation).
  Run `get_design_context` on the screen's node ID before writing component code.
  The screenshots and reference code it returns are the implementation spec.
- Encode §2–§4 as Tailwind `theme.extend` tokens + CSS variables in
  `apps/web/app/globals.css`. Never hardcode hex/px outside the token layer.
- Build §6 as shared components in `apps/web/components/ui/` (restyle shadcn/ui).
- The Figma frames are authored at `1443 × 706px` (app screens) — you'll see
  fractional pixel values like `0.909px`; **round to the scale in §3–§4** rather
  than copying fractional pixels verbatim.
- Keep app chrome (Inter, dark tokens) strictly separate from generated-theme
  styling code paths (those live in `theme.json` + generated CSS, not here).
