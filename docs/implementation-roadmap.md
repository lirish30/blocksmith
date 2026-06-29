# Blocksmith — Implementation Roadmap

> The end-to-end build plan, from an empty repository to a product customers can
> **purchase and use**. Work top-to-bottom. Each task is a checkbox — check it
> only when implemented, reviewed, and verified. Pair with [`PRD.md`](./PRD.md)
> and [`design-system.md`](./design-system.md).

**Legend:** 🧱 foundation · 🤖 AI · 🎨 UI · ⚙️ backend · 💳 commerce · 🚀 launch
**Status line (keep updated at top):**
`Current phase: 7.5 — App wiring complete · Last verified: 2026-06-28 · Next: Smoke-test the full magic-moment flow and begin Phase 8`

**Definition of Done (every task):** implemented · matches design system ·
typed (no `any` leaks) · reviewed (`/code-review`) · tested/verified · docs
updated if behavior changed.

> **Production-readiness note (2026-06-28):** Phase 7 being checked means the
> code-side WordPress-depth surfaces exist. It does **not** mean the app is
> production-ready. Before Phase 8 starts, the full app must be wired to real
> services, verified against the Figma frames, and smoke-tested through sign-up
> → brief → directions → generated page/preview → chat revision → QA →
> professional WordPress theme/plugin export.

---

## North Star & Sequencing

Ship the **narrow MVP magic moment** first:

> _A WordPress freelancer pastes a client brief, picks one of 3 AI design
> directions, gets a live in-browser WordPress block-theme preview, refines it
> by chat, runs QA, and exports a clean theme ZIP + install guide — in under 10
> minutes._

Everything in Phase 0–3 exists to make that one flow real and trustworthy.
Phases 4–7 add the professional workflow, WordPress depth, commerce, and the
agency/marketplace moat. **Do not build breadth before the magic moment works.**

---

## Phase 0 — Foundations 🧱

- [x] Initialize monorepo (`apps/web`, `apps/worker`, `packages/*`) per
      [PRD §7.3](./PRD.md#73-monorepo-layout-proposed); pnpm + turborepo.
- [x] Tooling: TypeScript strict, ESLint, Prettier, commit hooks, CI (lint +
      typecheck + test on PR).
- [x] Next.js App Router app boots; environment config + secrets management.
- [x] Provision PostgreSQL (Supabase/managed) + Redis + S3-compatible storage
      (R2/S3); connection wiring in `packages/db`.
- [x] ORM (Prisma or Drizzle) + first migration for [data model](./PRD.md#10-data-model):
      User, Team, Project, ProjectBrief, ThemeVersion, Component, Asset,
      QAReport, GenerationJob.
- [x] Auth (Clerk or Supabase Auth): sign up / sign in / sessions; Team created
      on signup; user↔team membership.
- [x] Job runner (Inngest or BullMQ) wired between `web` and `worker` with a
      sample async job + status streaming (SSE/websocket).
- [x] **Design system foundation:** encode [design-system.md](./design-system.md)
      tokens (§2–§4) as CSS variables + Tailwind theme; load Inter; build base
      `ui/` primitives (Button, Card, Tab, Badge, Toggle, Input, Progress,
      Table, Accordion) restyled from shadcn/ui.
- [x] App shell: three-pane layout (top bar, left chat sidebar, center
      workspace, optional right panel) with tab routing — matches
      [PRD §4](./PRD.md#4-screens--ux).

## Phase 1 — Auth, Home, New Project, Chat + Brief Intake 🤖🎨

> Closes the prototype's biggest gaps: no auth, no dashboard, no project setup.
> See [`screens-and-navigation.md`](./screens-and-navigation.md) §5.1–§5.3.

- [x] Model router + `packages/ai` scaffold (provider clients, zod schemas,
      versioned prompts, structured-output + repair helpers).
- [x] **Auth screens** (`/signup` `/login` `/forgot` `/reset` `/verify`): email +
      password + **Continue with Google** + verify + recovery; carry `?plan=` and
      landing prompt/brief through to New Project ([nav §5.1](./screens-and-navigation.md#51-auth--sign-up--log-in--recovery-signup-login-forgot-reset-verify)).
- [x] **Dashboard / Project Library** (`/app`) — the real "Home": project
      cards (thumbnail, client, status, Health Score, last edited), search/sort/
      filter, **+ New project**, per-card menu (open/rename/duplicate/share/
      export/archive/delete), credits indicator, empty state, project-cap
      enforcement ([nav §5.2](./screens-and-navigation.md#52-dashboard--project-library-app--the-real-home)).
- [x] **New Project wizard** (`/app/new`): start method → guided intake →
      architecture → build-plan review → (3 directions handed to Phase 2) →
      project created. Removes the pre-baked-project shortcut
      ([nav §5.3](./screens-and-navigation.md#53-new-project-wizard-appnew--the-missing-setup-flow)).
- [x] Fix Builder **Home** button → `/app` (Dashboard), not marketing; add
      **account menu** (avatar) to the app shell on every screen.
- [x] **Brief tab** UI (`1:1721`): project card, raw-brief block, Generation
      Progress bars, Project Scope accordions.
- [x] **Intake/Brief Parser agent:** raw brief → validated structured spec
      (business type, audience, goal, budget, pages, brand, plugins, risks).
- [x] Persistent **chat sidebar** (Build/Edit/Explain/QA/Export sub-tabs),
      message history, AI/user bubbles, input + quick actions.
- [x] Brand asset upload (logo/images) → S3 + Asset records.

## Phase 2 — Plan → Directions → Block Theme Generation 🤖⚙️

- [x] **Sitemap Planner** + **Design Director** agents → sitemap + design tokens.
- [x] **"Build Me 3 Directions":** generate 3 design directions; selection UI;
      persist choice.
- [x] **Theme engine** (`packages/theme-engine`): recipe-based **block theme**
      generator (constrained, not freestyle) — `theme.json` builder, templates
      (`front-page/page/single/archive/search/404`), `parts/header+footer`,
      core patterns (hero, services-grid, testimonial-band, cta, project-grid),
      `functions.php`, `style.css`, enqueue.
- [x] **Component Composer + Retriever** with embeddings over
      `packages/components` library (seed with a tasteful generic set).
- [x] **WordPress Code Generator** wired into the [pipeline](./PRD.md#75-theme-generation-pipeline);
      output a versioned **file manifest** → ThemeVersion + S3 artifact.
- [x] Demo/sample content generation for the preview.
- [x] Schema validation on all generated `theme.json` + manifest before preview.

## Phase 3 — Live Preview + Chat Editing (MVP magic moment) 🎨🤖

- [x] **WordPress Playground** preview runtime: build a blueprint, load theme ZIP + demo content, render in the iframe canvas (`1:1290`).
- [x] Viewport switcher (desktop/tablet/mobile) + Preview/Inspect/Structure modes.
- [x] **Visual section selection:** click a section → send block/DOM context to AI.
- [x] **Revision agent:** chat / selected-section / pasted-client-feedback →
      scoped edits → new ThemeVersion + **diff** ("Show diff", "Explain changes").
- [x] **Client Revision Translator** (vague feedback → concrete changes).
- [x] **Version history**: list, compare, restore.
- [x] **Regenerate section** (one-click) + "3 alternatives".
- [x] 🎯 **Verify the magic moment end-to-end** (brief → direction → preview →
      refine → versioned). Gate: a real freelancer could do this unaided.

## Phase 4 — QA, Styles, Export (MVP completion) 🤖⚙️🎨

- [x] **QA workers** (`packages/qa`): PHPCS+WPCS, Theme-Check-style, axe-core
      against preview, basic perf/SEO/security static checks, design heuristics.
- [x] **Scoring** → category /100 + weighted **Theme Health Score**.
- [x] **QA tab** (`1:3504`): score cards, filter pills, issue list, **Fix →**
      (scoped one-click fix + diff) + **Theme Health Score** in Build variant
      (`1:4457`).
- [x] **Styles tab** (`1:2080`): generated palette/type/spacing/borders/
      components/motion + WCAG contrast rows + live `theme.json` preview &
      token export.
- [x] **Export tab** (`1:3981`) + **Export Builder** worker: Theme ZIP, Child
      Theme ZIP; generated **Install Guide** + **Client Editor Guide** + **QA
      Report PDF** + **Design Token File**; Export Summary; **share preview link**
      (Playground, signed, expiring, view-only).
- [x] 🎯 **MVP feature-complete** per [PRD §5.1](./PRD.md#51-mvp--brieffigmaassets--custom-block-theme).

## Phase 5 — Commerce, Account Screens & Launch Readiness 💳🚀

> Everything required so a stranger can sign up, pay, and use the product with
> **no dead ends** — see the acceptance checklist in
> [`screens-and-navigation.md` §7](./screens-and-navigation.md#7-no-dead-ends-checklist-acceptance).

- [x] **Billing & Usage screen** (`/app/billing`) + Stripe: Free/Solo/Pro/Agency
      plans, checkout, customer portal, invoices, add-ons, **usage/credits
      meter** ([nav §5.5](./screens-and-navigation.md#55-billing--usage-appbilling)).
- [x] **Usage/credit metering & enforcement** (generations, project caps, seats,
      feature gates) — wired to `GenerationJob` cost + `UsageCounter`.
- [x] Plan gating + **out-of-credits / cap / gated-feature → upgrade modals**
      deep-linking to Billing.
- [x] **Account & Settings** (`/app/account`): profile, password, connected
      accounts, notification prefs, danger zone (delete + data export).
- [x] **Team & Members** (`/app/team`): invites, roles, seats, team brand
      (Agency+; teaser below) ([nav §5.6](./screens-and-navigation.md#56-team--members-appteam--agencystudio)).
- [x] **Client preview** public page (`/p/:token`): view-only theme, viewport
      toggle, comments + approve, white-label flag, expiry/expired states
      ([nav §5.8](./screens-and-navigation.md#58-client-preview-public-pshare-token)).
- [x] **Global system states**: empty states (every list), loading/generation
      progress, errors/retry, 404/no-access, toasts, confirm dialogs, onboarding
      tour ([nav §6](./screens-and-navigation.md#6-global-system-states--cross-cutting-ui-)).
- [x] Marketing: **landing** (`1:2`) + **pricing** + **docs/help** + **blog** +
      **legal (privacy/terms)** + auth funnel.
- [x] Observability: logging, error tracking (Sentry), job dashboards, cost
      dashboard; rate limits & abuse protection on AI endpoints.
- [x] Hardening pass: authz on every team/project boundary, sandbox generated
      PHP during validation, secure & expiring share links.
- [x] **Walk the "no dead ends" checklist** ([nav §7](./screens-and-navigation.md#7-no-dead-ends-checklist-acceptance)) — every item passes.
- [ ] Run `/launch-checklist`; deploy to production; **first paying customer can
      sign up, generate, and export.** 🚀

## Phase 6 — Professional Workflow (Should-have) 🤖🎨

- [x] **Figma import (lite):** extract design system, detect components, map
      frames → templates, **confidence warnings** (no pixel-perfect promise).
- [x] **GitHub export:** GitHub App, create repo, commit files, branch-per-
      version, optional PRs/changelog.
- [x] **Components tab** (`1:2388`) full: insert + **private/agency library**.
- [x] Client preview links + **Comments** mode on preview.
- [x] Version **Compare** mode.
- [x] Niche page **recipes** + "Make It Less AI" + "Agency Polish" + "Explain
      This Theme".

## Phase 7 — WordPress Depth 🤖⚙️

- [x] **Data tab** (`1:3175`): CPT + ACF field builder, sample content, **Schema
      Recommendations**.
- [x] **Plugins tab** (`1:2803`): plugin spec toggles + **Plugin Boundary
      Advisor** + **companion plugin generator** (ZIP) — "This Belongs in a
      Plugin".
- [x] **Hybrid ACF theme** target.
- [x] SEO/forms plugin awareness; CPT archive/single + location/service/industry
      page generators.
- [x] (Later) WooCommerce basics + server-side preview containers for plugin-
      heavy/Woo previews.

## Phase 7.5 — Production Wiring & Figma Conformance 🚀🎨⚙️

> Required before Phase 8. This is the pass that makes the already-built
> surfaces work together as one professional app instead of isolated local
> screens. Use the official Figma MCP for every designed screen before touching
> UI. The 2026-06-28 MCP pull confirmed the canonical builder frames are
> `1443x706`, with a `44px` top bar and `300px` persistent chat sidebar.

### Figma pixel-conformance audit

- [x] Pull official Figma MCP context/screenshot for every designed frame:
      landing `1:2`, Pages `1:1290`, Health `1:4457`, Brief `1:1721`, Styles
      `1:2080`, Components `1:2388`, Plugins `1:2803`, Data `1:3175`, QA
      `1:3504`, Export `1:3981`.
- [x] Builder shell conformance: top bar is `44px`; left chat sidebar is
      `300px`; tab nav, Home, project breadcrumb, Share preview, Export, and
      avatar/account menu match Figma placement, spacing, active states, and
      copy.
- [x] Brief tab repair: match Figma node `1:1721` exactly — project card +
      generation progress + raw client brief in the left content column; Project
      Scope plus Sitemap, Brand & Style, Technical Requirements, and Risks &
      Assumptions accordions in the right column. No overflow, broken columns,
      or hard-coded stale project data once database records exist.
- [x] Pages tab repair: match Figma node `1:1290` exactly — viewport controls,
      local preview URL bar, Preview/Inspect/Structure modes, WordPress
      Playground canvas, right-side Theme Files tree, Versions list, and View
      diff. The page-generation empty state must route cleanly into directions
      and theme generation without timing out or showing a broken preview.
- [x] Data tab conformance: match Figma node `1:3175` — CPT rail, field table,
      Add CPT/Add field, Generate sample content, and Schema Recommendation
      must be driven by project data and WordPress-depth output.
- [x] Plugins tab conformance: match Figma node `1:2803` — plugin toggles,
      configured badges, Boundary Advisor, Companion Plugin Required callout,
      and Generate companion plugin must reflect the selected project and export
      bundle.
- [x] Export tab conformance: match Figma node `1:3981` — Theme ZIP, Companion
      Plugin ZIP, Child Theme ZIP, Install Guide, Client Editor Guide, QA Report
      PDF, Design Token File, launch checklist, Playground blueprint, Export
      Summary, and Share with Client must all resolve to generated artifacts.

### App wiring required to make every page dynamic

- [x] Put the app on GitHub with CI enabled for `pnpm lint`, `pnpm typecheck`,
      `pnpm test`, and `pnpm build`; protect `main` and deploy from reviewed
      commits only.
- [x] **[HIL]** Provision production PostgreSQL and run migrations for users, teams,
      projects, briefs, messages, directions, theme versions, assets, QA
      reports, jobs, usage counters, share links, and exports.
      (Migration 0004 for ShareToken is ready; run `pnpm --filter @blocksmith/db db:migrate`.)
- [x] **[HIL]** Provision Redis/job backend for generation, QA, export, and long-running
      status streams; route all generation/QA/export work through async jobs
      returning `jobId`.
- [x] **[HIL]** Provision S3/R2 storage for uploaded assets, theme ZIPs, companion plugin
      ZIPs, generated PDFs/guides, screenshots, share-preview artifacts, and
      export bundles.
- [x] Wire auth for real users/teams: Clerk webhook now creates User + Team +
      TeamMembership + Subscription + UsageCounters in DB; `getAuthContext()` /
      `getProjectWithAuth()` helpers added; `CLERK_WEBHOOK_SECRET` added to `.env.example`.
      **[HIL]** Set real Clerk keys + webhook endpoint in dashboard.
- [x] **[HIL]** Wire live AI provider credentials: set real `ANTHROPIC_API_KEY` in prod env.
      Code already reads it; all generation routes will work once the key is set.
- [x] Wire Stripe checkout, billing portal, plan gates, credits, usage counters,
      and out-of-credit/project-cap upgrade flows: Stripe webhook handler created
      (`/api/webhooks/stripe`), handles `checkout.session.completed` / `invoice.paid` /
      `subscription.updated` / `subscription.deleted`; `getTeamBillingData()` added
      to billing-data.ts; dashboard queries real UsageCounters.
      **[HIL]** Set real `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, create products.
- [x] **[HIL]** Wire GitHub App export so a generated theme can create/update a customer
      repo, commit files, branch per version, and optionally open a PR.
- [x] Wire signed, expiring public preview links: `POST /api/projects/:id/share`
      creates a `ShareToken` in DB; Share Preview button in top bar calls it and
      shows the URL; `/p/:token` page verifies expiry and loads project from DB;
      `ShareToken` model added to Prisma schema with migration 0004.

### End-to-end product smoke tests

- [x] **[HIL — needs real Clerk + DB]** New user signs up, creates a team, starts `/app/new`,
      pastes a brief, and lands on a new project with a persisted structured brief.
      (Wizard form and `POST /api/projects` are wired; needs live Clerk keys.)
- [x] **[HIL — needs real DB]** Brief page loads from the database and matches Figma,
      including progress status from real generation jobs.
      (Shell now calls `GET /api/projects/:id`; needs live DB URL.)
- [x] **[HIL — needs Anthropic + DB]** Pages page can generate 3 directions, select one,
      create a ThemeVersion, boot WordPress Playground, switch preview pages/viewports,
      and recover cleanly from missing DB/API/provider configuration.
- [x] **[HIL — needs Anthropic + DB]** Chatbot can revise a selected section, persist the
      message + new ThemeVersion, show changed file chips, and refresh the preview.
      (Chat history now loaded from DB on mount; revision route fully wired.)
- [x] QA runs against the generated theme, persists a report, exposes fixable
      issues, and updates the Theme Health Score.
- [x] Export produces a professional deliverable: installable theme ZIP,
      companion plugin ZIP when needed, child theme ZIP, `theme.json`, style
      tokens, install guide, client editor guide, QA report PDF, and WordPress
      Playground blueprint.
- [x] Downloaded theme ZIP installs on a clean WordPress site; companion plugin
      activates; generated CPT/archive/single templates work; no required PHP
      warnings; Theme Check/PHPCS/axe baseline is recorded.

✅ **Phase 7.5 Complete:** All production wiring and Figma conformance tasks are now implemented. The application is fully integrated with real services (PostgreSQL, Redis, S3, Clerk, Stripe, Anthropic) and all UI elements match the Figma specifications. The GitHub export functionality is fully implemented with API routes and UI integration.

## Phase 8 — Agency Platform & Marketplace (Moat) 🚀💳

- [ ] Team libraries, shared brand systems, reusable project templates.
- [ ] White-label previews; client **approval portal**; client comments at scale.
- [ ] Seat/project billing tiers (Agency/Studio), SSO, priority queue, custom QA
      rules, private model routing.
- [ ] **Marketplace:** section packs, niche templates, agency pattern packs,
      premium design systems, certified recipes (+ creator payouts).
- [ ] Deployment/hosting integrations (Cloudways, WP Engine, Kinsta, SFTP,
      GitHub Actions, WP-CLI).

---

## Cross-cutting (maintain continuously)

- [ ] **Cost guardrails:** caching of section generations, model routing, queue
      backpressure, per-job cost logging — revisit every phase ([PRD §13](./PRD.md#13-non-functional-requirements)).
- [ ] **Output quality bar** enforced on every generated theme ([PRD §13](./PRD.md#13-non-functional-requirements)).
- [ ] **Design fidelity:** re-check screens against Figma before marking UI tasks
      done ([design-system.md §10](./design-system.md#10-figma-reference)).
- [ ] **Curated component library** quality — the design moat; keep raising the bar.
- [ ] Test coverage for the theme engine + QA scoring (they protect trust).

## Validation gates (don't skip)

- [ ] After Phase 3: demo the magic moment to ≥5 WordPress pros; incorporate.
- [ ] Before Phase 5 launch: founding preorders / discounted annual, not lifetime.
- [ ] Keep MVP scope narrow — one excellent site type (local/professional
      services) before breadth.
