# CLAUDE.md — Blocksmith

Guidance for Claude Code (and any AI coding agent) working in this repository.
Read this first, then the linked docs before writing code.

## What we're building

**Blocksmith** is a chat-first **AI WordPress theme studio** for freelancers and
small agencies. It turns a client brief, Figma file, brand assets, and plugin
requirements into a clean, exportable, **native WordPress theme** — with a live
in-browser preview, a generated design system, multi-agent QA, and client-ready
handoff docs.

- Surface: _Figma Make + Shipper_. Underneath: _Pinegrow-grade WordPress
  seriousness_. Purpose-built for professional theme delivery.
- Promise: **Build a custom WordPress theme 5× faster without surrendering
  ownership to a page builder.**
- Mantra: **Export the theme. Own the code. Keep the client.**
- It is **NOT** a page builder, a hosted CMS, or a generic "build any website"
  tool. Don't drift toward those.

## The documents (read in this order)

1. [`docs/PRD.md`](docs/PRD.md) — product requirements + full technical
   architecture, screens, AI agents, data model, API, QA, pricing.
2. [`docs/design-system.md`](docs/design-system.md) — **canonical** app UI
   tokens & components. Do not invent styles.
3. [`docs/screens-and-navigation.md`](docs/screens-and-navigation.md) — the
   complete screen inventory, sitemap, routing, and a per-screen map of **every
   link and its destination**. The "no dead ends" contract. It also specs the
   account-level screens the Figma prototype is missing (auth, dashboard, new-
   project setup, billing, team, client preview, system states).
4. [`docs/implementation-roadmap.md`](docs/implementation-roadmap.md) — the
   phased build plan with task checkboxes. Work top-to-bottom.
5. `Blocksmith - AI WordPress theme generator.md` — the original product
   strategy (deep background, competitor analysis, file-output trees, pricing
   rationale). Source of truth for _intent_.

## How to work here

- **Start from the roadmap.** Pick the next unchecked task in the current phase.
  Don't build breadth before the [MVP magic moment](docs/implementation-roadmap.md#north-star--sequencing)
  works (brief → 3 directions → live preview → chat refine → QA → export ZIP,
  under 10 minutes).

- **MANDATORY — Figma-first for all UI work.** Before writing a single line of
  component or page code, pull the live design from Figma using the Figma MCP
  tool `get_design_context`. This is not optional. The Figma file is the source
  of truth for layout, copy, spacing, component composition, and visual states.

  **File key:** `fhR71wRQ2YOlD9xDuFxOhf`
  **Figma URL:** [Open Blocksmith in Figma](https://www.figma.com/design/fhR71wRQ2YOlD9xDuFxOhf/Blocksmith?node-id=0-1)

  Steps every time you build a designed screen:
  1. Load `/figma-use` skill (or ensure `get_design_context` MCP tool is available).
  2. Call `get_design_context(fileKey: "fhR71wRQ2YOlD9xDuFxOhf", nodeId: "<ID>")`.
  3. Implement from the reference code + screenshot it returns.
  4. Call `get_screenshot` on the same node to compare your render.

  **Node IDs for every screen** are in [design-system §10.2](docs/design-system.md#102-screen-node-ids)
  and [screens-and-navigation §3](docs/screens-and-navigation.md#3-screen-inventory).

  Quick reference — all screens on one Figma page (`0:1`):

  | Screen                   | Node ID  |
  | ------------------------ | -------- |
  | Landing / homepage       | `1:2`    |
  | App — Pages (Build)      | `1:1290` |
  | App — Theme Health Score | `1:4457` |
  | App — Brief              | `1:1721` |
  | App — Styles             | `1:2080` |
  | App — Components         | `1:2388` |
  | App — Plugins            | `1:2803` |
  | App — Data               | `1:3175` |
  | App — QA                 | `1:3504` |
  | App — Export             | `1:3981` |

- **Conform to the design system.** Encode tokens once (CSS vars + Tailwind);
  never hardcode hex/px in components. See [docs/design-system.md](docs/design-system.md).
- **Keep two design systems separate:** the **app chrome** (dark, Inter, blue
  accent — this is design-system.md) vs the **generated theme's** design system
  (a per-project product feature output as `theme.json`). Never bleed one into
  the other.
- **Constrain generation.** The theme engine assembles + parameterizes vetted
  recipes and a curated component library; it does **not** freestyle arbitrary
  PHP/CSS. Validate every AI output (zod) before it touches the file generator.
  Code quality and design taste are the product's survival; treat them that way.
- **Structured AI I/O.** Every agent returns schema-validated JSON. Prompts live
  in `packages/ai/prompts`, versioned. Model routing lives in `packages/ai`.
- **Cost is a feature.** Cache section generations, route small edits to cheaper
  models, record per-job model usage/cost, respect credit limits.
- **Output quality bar** (every generated theme): global tokens (no random
  inline CSS), semantic HTML, correct heading + WP template hierarchy, data→
  companion-plugin separation when needed, AA contrast, responsive (no absolute-
  position hacks), editor styles, docs, QA report, no builder lock-in.

## Tech stack (see [PRD §7](docs/PRD.md#7-technical-architecture))

Next.js + TypeScript + Tailwind + shadcn/ui · Zustand + TanStack Query · Monaco
for code/diff · iframe preview canvas. Backend: Node/TS, PostgreSQL (+ Prisma/
Drizzle), Redis, S3-compatible storage, Inngest/BullMQ workers, Docker preview
containers (Pro), GitHub App. Preview: **WordPress Playground** (MVP), server WP
containers (Pro). QA: PHPCS+WPCS, Theme-Check-style, axe-core, Lighthouse.

Proposed monorepo: `apps/web`, `apps/worker`, `packages/{ai,theme-engine,qa,
components,db,ui,types}`.

## Engineering conventions

- TypeScript strict. Validate external/AI data with zod at the boundary.
- Match surrounding code style; keep app chrome and generated-theme code paths
  isolated.
- Long operations are async jobs that return a `jobId` and stream status — never
  block a request on generation/QA.
- Authorize every team/project boundary. Sandbox generated PHP during
  validation. Share links are signed, expiring, view-only.
- Update the roadmap status line + check boxes as you complete work, and update
  docs when behavior changes.

## Definition of done

Implemented · **verified against Figma design** (`get_design_context` + visual
compare) · matches the design system · typed · reviewed (`/code-review`) ·
verified against the relevant screen/flow · docs updated.

## Slash commands worth knowing here

- **`/figma-use`** — MUST run before any UI implementation. Loads the Figma
  Plugin API skill and enables `get_design_context` / `get_screenshot` for the
  design file `fhR71wRQ2YOlD9xDuFxOhf`. See "Mandatory Figma-first" above.
- `/code-review`, `/security-review` — before landing sensitive surfaces (AI
  endpoints, export, billing, generated-PHP handling).
- `/build-mvp`, `/build-loop-claude-code` — drive roadmap execution.
- `/launch-checklist` — before going live (Phase 5).
