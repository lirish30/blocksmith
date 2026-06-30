# Blocksmith — Implementation Roadmap

> **The single source of truth for implementation tasks.** This file absorbs
> and supersedes the former `design-gap-report.md` and `launch-gap-analysis.md`
> (both deleted). The [`launch-checklist.md`](./launch-checklist.md) remains as
> a short operational runbook that points back here. Pair with
> [`PRD.md`](./PRD.md), [`design-system.md`](./design-system.md), and
> [`screens-and-navigation.md`](./screens-and-navigation.md).

**Status line (keep updated):**
`Current phase: C complete — builder workflow edits wired for full-project brief, style saves, CPT adds, file/code inspection, and dashboard table actions · Last verified: 2026-06-30 · Next: Phase D (design fidelity / Figma conformance)`

---

## How to use this roadmap

- **Work top-to-bottom within a phase.** Phases are ordered so each is
  independently shippable and verifiable.
- **Check a box only when** implemented · matches design system · typed (no
  `any` leaks) · reviewed · tested/verified · docs updated if behavior changed.
- **Tags:** 🤖 agent-doable · 🧑 human-in-loop (credentials, accounts, legal) ·
  🤝 agent prepares, human completes externally.
- **Truth over optimism:** tasks previously marked "done" but stubbed in code
  have been re-opened with their true status.
- **Removal over decoration:** any button that cannot be wired to serve the
  product goal is removed, not left as a dead end.

---

## North Star

Ship the **narrow MVP magic moment** first:

> _A WordPress freelancer pastes a client brief, picks one of 3 AI design
> directions, gets a live in-browser WordPress block-theme preview, refines it
> by chat, runs QA, and exports a clean theme ZIP + install guide — in under 10
> minutes._

Phases A–C make that flow real with zero dead buttons. Phases D–G add design
fidelity, production wiring, content, and launch verification. The Appendix
(marketplace, agency platform, WooCommerce depth) is explicitly deferred.

**Mantra:** Export the theme. Own the code. Keep the client.

---

## Phase A — Make the magic moment actually work

_Goal: brief → 3 directions → live WP preview → chat revise → QA → export ZIP,
under 10 min, with real data end to end. The old roadmap marked Phases 0–7.5
"done," but the worker, WP Playground, real ZIP generation, and chat persistence
are stubbed. This phase closes those gaps._

- [x] A1 🤖 **Real async job queue.** Replace synchronous in-process generation
      with a real `apps/worker` consumer (BullMQ or Inngest) of the
      `GenerationJob` table. `/api/projects/[id]/generate` enqueues, returns
      `jobId`, streams status via SSE. _Done when: a generation runs in the
      worker, the web process stays responsive, and status streams to the UI._
      Files: `apps/worker/src/index.ts`, `apps/web/src/app/api/projects/[id]/generate/route.ts`.
- [x] A2 🤖 **Wire WordPress Playground preview.** `preview-canvas.tsx` must
      boot a real `@wp-playground/client` iframe from the active
      `ThemeVersion` ZIP + demo content — not a static file tree. Viewport
      switcher resizes the iframe. _Done when: the Pages tab shows a live,
      navigable WordPress site rendering the generated theme._
      Files: `apps/web/src/components/preview-canvas.tsx`, `preview-workspace.tsx`.
- [x] A3 🤖 **Real ZIP + document generation.** `buildExportBundle` in
      `packages/qa` must produce actual `.zip` archives (theme, companion
      plugin, child theme) and real PDF/token files — not metadata-only.
      _Done when: every Download button in the Export tab serves a real,
      installable file._ Files: `packages/qa/src/index.ts`.
- [x] A4 🤖 **Extract prompts to versioned files.** Move prompts out of
      `packages/ai/src/index.ts` into `packages/ai/prompts/` (sitemapPlanner,
      designDirector, clientTranslator, revisionAgent). _Done when: the prompts
      directory contains one file per agent and `index.ts` imports them._
- [x] A5 🤖 **Persist chat messages.** `ChatSidebar` loads history via
      `GET /api/projects/[id]/messages`; `hasTheme` derived from existence of a
      `ThemeVersion` (not `useState(true)`); user messages persisted on send.
      _Done when: chat history survives a page reload._ Files: `apps/web/src/components/project-shell.tsx`.
- [x] A6 🤖 **Wire "Share preview" button.** Top-bar button →
      `POST /api/projects/[id]/share` → modal with copyable `/p/:token` URL;
      `/p/:token` loads the real ThemeVersion into WP Playground. _Done when:
      clicking Share produces a working public link a client can open._
- [ ] A7 🤖 **Verify magic moment end-to-end.** Real brief → 3 directions →
      select → generate job → live preview → chat revision → new version + diff
      → QA → export ZIP that installs on a clean WordPress site. **Gate: a real
      freelancer could do this unaided.** _Status: code path is wired; the
      Pages tab now renders `DirectionsWorkspace` (Generate 3 Directions →
      Choose → Build Theme) when no `ThemeVersion` exists, then swaps to the
      live `PreviewWorkspace` once generation completes. The builder now exposes
      editable full-project brief/scope fields, active theme style saves,
      explicit CPT seeding, file/code inspection, and generated theme global
      settings in wp-admin. Live browser smoke still needs the app server,
      worker process, DB/auth session, and a clean WordPress install check
      running together._

---

## Phase B — Wire every project tab to live data

_Goal: zero hardcoded demo constants in `project-shell.tsx`. Six of eight tabs
currently render `samplePhase4Manifest`, `phase7DepthPlan`, `phase4Report`, or
`phase4ExportBundle` instead of the actual loaded project._

- [x] B1 🤖 **Brief tab.** Drive Generation Progress bars from real
      `GenerationJob.progress`; "Edit brief" opens an editable field that
      PATCHes `ProjectBrief.rawBrief`.
- [x] B2 🤖 **Styles tab.** Load palette/type/spacing from active
      `ThemeVersion` `theme.json`; download buttons serve real
      `theme.json`/`style.css`/`tokens.json`; WCAG contrast runs against actual
      colors.
- [x] B3 🤖 **Components tab.** Category sidebar + search filter the grid;
      "Insert" queues a chat revision; "Save to library" creates a `Component`
      row in DB.
- [x] B4 🤖 **Plugins tab.** Toggles persist to `ProjectBrief.structuredSpec`;
      "Generate companion plugin" enqueues a real job and serves the ZIP.
- [x] B5 🤖 **Data tab.** CPTs/fields load from structured spec; Add CPT/Add
      field persist; "Generate sample content" calls AI; "Apply suggested
      schema" updates spec.
- [x] B6 🤖 **QA tab.** Loads latest `QAReport` from DB; filter pills filter
      issues; "Fix →" calls `/api/projects/[id]/revise` with issue context and
      updates score.
- [x] B7 🤖 **Export tab.** Every Download button calls a real artifact API;
      GitHub "Connect" launches App OAuth; "Share with Client" creates
      ShareToken; Export Summary reflects real ThemeVersion.
- [x] B8 🤖 **Pages tab.** Theme Files tree + Versions list load from
      `ThemeVersion.fileManifest` and DB; "View diff" opens Monaco diff viewer.

---

## Phase C — Make every button effective (no dead ends)

_Goal: every interactive element resolves to a real destination or defined
behavior. Walk [`screens-and-navigation.md` §7](./screens-and-navigation.md#7-no-dead-ends-checklist-acceptance)
after completing this phase._

- [x] C1 🤖 **Landing buttons.** "Attach brief" → file upload or remove;
      "Import Figma" → Figma import flow or remove; niche pills read from input
      text → `/signup?brief=`; pricing CTAs pass `?plan=`.
- [x] C2 🤖 **Landing mobile nav.** Add hamburger → sheet/drawer for `<md`
      (currently `hidden md:flex` with no fallback).
- [x] C3 🤖 **Remove fabricated social proof.** Replace "2,400+ WordPress
      professionals" / "4.9 / 5" with honest "Early Access" copy or remove.
- [x] C4 🤖 **Dashboard search/filter/sort.** Wire to backend query + URL
      params (UI exists but doesn't affect results).
- [x] C5 🤖 **Account settings save handlers.** Profile, password,
      notifications, connected accounts; `/api/account/export` returns real DB
      export (currently hardcoded JSON).
- [x] C6 🤖 **Team + Library pages.** Real invites/roles/seats from DB;
      Library page shows real team library data or is removed.
- [x] C7 🤖 **Blog + Docs.** Real post list + detail routes, or remove nav
      links. Docs: real getting-started content or remove.
- [x] C8 🤖 **Verify `/about`** has real content (audit says implemented —
      confirm).
- [x] C9 🤖 **Walk the no-dead-ends checklist.** Every failing item in
      `screens-and-navigation.md §7` becomes a fix or a removal.

---

## Phase D — Design fidelity (Figma conformance)

_Goal: app chrome matches Figma tokens exactly. Absorbs the former
`design-gap-report.md`._

- [ ] D1 🤖 **Verify design tokens** in `globals.css` against Figma: header bg
      `rgba(5,12,16,0.9)`, border `rgba(255,255,255,0.08)`, text opacities
      (faint `0.15`, subtle `0.32`, secondary `0.52`), accent tints
      (`rgba(184,204,232,0.08/0.2)`), accent light `#b8cce8`.
- [ ] D2 🤖 **Chat sidebar bubbles.** Asymmetric radii (AI `rounded-tl-[6px]`,
      User `rounded-tr-[6px]`); correct bg/border/text-opacity per Figma; AI
      avatar `size-6`; message gap `space-y-4`; bubble padding `px-3 py-2.5`.
- [ ] D3 🤖 **Builder top bar.** Add avatar/account menu (settings, billing,
      team, sign out); fix breadcrumb separator `leading-6`; verify Export
      button visual.
- [ ] D4 🤖 **Landing page assets.** Download 4 Figma-hosted images to
      `/public/images/` (Hero interior, Nexum Financial, Aldrich Hotel, Vantage
      Law); add Agency ($199) pricing card; add "How it works" underline
      decoration.
- [ ] D5 🤖 **Components tab labels.** Fix categories to Figma ("Heroes",
      "Navigation", "Services", "Portfolio", "Testimonials", "CTAs", "Blog",
      "Contact", "My Library"); add count badges; add "Generate with AI" button.

---

## Phase E — Production services & security hardening

_Goal: real services wired, every boundary authorized, generated PHP sandboxed.
Absorbs the former `launch-gap-analysis.md` §1, §2, §6._

- [ ] E1 🧑 **Provision production PostgreSQL** (pooled URL), Redis, S3/R2; run
      migrations; enable backups.
- [ ] E2 🧑 **Clerk production.** Keys, Google OAuth, webhook endpoint at
      `/api/webhooks/clerk`, production redirect URLs.
- [ ] E3 🤖 **Real Svix verification.** Implement full Svix signature
      verification in Clerk webhook (currently header-presence check only).
- [ ] E4 🧑 **Anthropic production.** Key + spend limit; verify one real paid
      generation completes and cost is logged.
- [ ] E5 🧑 **Stripe live.** Products/prices for Free/Solo/Pro/Agency;
      `STRIPE_SECRET_KEY`, webhook secret; register `/api/webhooks/stripe`; test
      low-value purchase + refund.
- [ ] E6 🧑 **GitHub App.** Generate/download private key + client secret; set
      `GITHUB_APP_SLUG=blocksmith-app`; verify install + export on test repo.
- [ ] E7 🤖 **Authz on every project route.** Every `/api/projects/[id]/**`
      handler verifies the authenticated user owns the project via
      `getProjectWithAuth()`.
- [ ] E8 🤖 **Share link expiry.** Server-side `expiresAt > now()` check before
      rendering `/p/:token`.
- [ ] E9 🤖 **Redis-backed rate limiting.** Switch from in-memory to Redis,
      keyed by authenticated user ID.
- [ ] E10 🤖 **PHP sandbox.** Never `eval`/`exec` generated PHP; sandbox
      during QA validation.
- [ ] E11 🤖 **Signed S3 URLs.** Asset downloads use pre-signed URLs with
      15-min TTL.
- [ ] E12 🤖 **Observability.** Wire Sentry (error tracking), real job
      dashboard, cost dashboard; confirm rate limits on AI endpoints.

---

## Phase F — Content, trust & legal

_Goal: no fabricated claims; legal pages ready for paid customers._

- [ ] F1 🧑 **Counsel-reviewed Privacy + Terms.** Replace starter copy with
      text covering AI processing, data retention, theme IP ownership,
      share-link behavior.
- [ ] F2 🤖 **Blog content.** 2–3 launch posts (what Blocksmith is, why
      WordPress, a demo) or remove.
- [ ] F3 🤖 **Docs content.** Getting-started guide, FAQ, "what gets exported"
      or remove.
- [ ] F4 🤖 **Verify error/not-found states** render with design system.

---

## Phase G — Launch verification & deploy

_Goal: a real paying customer can complete the full journey. Absorbs the former
`launch-checklist.md` operational steps; see
[`launch-checklist.md`](./launch-checklist.md) for the short runbook._

- [ ] G1 🤖 **Production build.** `pnpm lint && pnpm typecheck && pnpm test &&
    pnpm build` — fix all failures.
- [ ] G2 🧑 **GitHub + CI.** Push repo; add `.github/workflows/ci.yml`
      (lint/typecheck/test/build on every PR); protect `main`.
- [ ] G3 🤝 **Deploy.** `apps/web` → Vercel, `apps/worker` → worker host; set
      all production env vars; connect custom domain + HTTPS.
- [ ] G4 🤖 **No-dead-ends + e2e smoke test.** Signup → brief → directions →
      preview → revise → QA → export ZIP → install on clean WP → share link →
      Stripe upgrade → refund. Every item in `screens-and-navigation.md §7`
      passes.
- [ ] G5 🧑 **Test as real customer** on desktop + mobile.
- [ ] G6 🤖 **Post-launch.** Confirm Sentry, logs, job dashboard, cost
      dashboard; establish weekly ops review.

---

## Appendix — Deferred (not required for launch)

These are the former Phase 8 and cross-cutting items. They build on a launched,
working product — do not start them before Phase G is complete.

- **Agency platform:** team libraries, shared brand systems, reusable project
  templates, white-label previews, client approval portal, SSO, priority queue,
  custom QA rules, private model routing, seat/project billing tiers
  (Agency/Studio).
- **Marketplace:** section packs, niche templates, agency pattern packs,
  premium design systems, certified recipes (+ creator payouts).
- **Deployment/hosting integrations:** Cloudways, WP Engine, Kinsta, SFTP,
  GitHub Actions, WP-CLI.
- **WordPress depth (later):** WooCommerce beyond basics; server-side WP
  preview containers for plugin-heavy/Woo previews; Figma import beyond lite;
  niche page recipes beyond local/professional services.

---

## Cross-cutting (maintain continuously)

- **Cost guardrails:** cache section generations, model routing by task, queue
  backpressure, per-job cost logging — revisit every phase (PRD §13).
- **Output quality bar** on every generated theme: global tokens (no inline
  CSS), semantic HTML, correct heading + WP template hierarchy, data→companion-
  plugin separation, AA contrast, responsive, editor styles, docs, QA report,
  no builder lock-in.
- **Design fidelity:** re-check screens against Figma before marking UI tasks
  done (`design-system.md` §10).
- **Curated component library quality** — the design moat; keep raising the bar.
- **Test coverage** for theme engine + QA scoring (they protect trust).

---

## Validation gates (don't skip)

- [ ] After Phase A7: demo magic moment to ≥5 WordPress pros; incorporate
      feedback.
- [ ] Before Phase G launch: founding preorders / discounted annual, not
      lifetime.
- [ ] Keep MVP scope narrow — one excellent site type (local/professional
      services) before breadth.
