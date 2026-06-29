# Blocksmith — Launch Gap Analysis

> Written: 2026-06-28 · Branch: `codex/phase-0-foundations`
> Purpose: Brutally honest audit of everything standing between the current
> codebase and **a real paying customer signing up, generating a theme, and
> exporting it**.
>
> Sections are ordered by blocking severity. Items marked **[HIL]** require
> human-in-the-loop action (credentials, external accounts, payments, GitHub).

---

## 0. Executive Summary

The visual design shell is nearly complete and looks impressive. The UI is
≈85% pixel-faithful to Figma. The data model is solid. Multiple API routes
and package internals are well-structured.

**What does not exist yet:** any runtime connection to real services. Every
piece of data rendered in the app today is hardcoded in `project-shell.tsx`
and `app/page.tsx`. Auth is commented out. The Anthropic key is a
placeholder. Stripe URLs are placeholders. S3, Redis, and PostgreSQL point at
`localhost`. The New Project wizard does not submit. The Dashboard reads a
hardcoded array. No CI exists.

The gap is not cosmetic — it is the entire backend and all service wiring.
Plan for ~2–4 weeks of focused work to close it.

---

## 1. Credential / Infrastructure Gaps — Human in the Loop Required

None of these can be automated. You must create the accounts and add the keys.

### 1.1 Auth — Clerk [HIL]

- **Current:** `CLERK_SECRET_KEY` and `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` are
  commented out in `.env.local`. The middleware (`middleware.ts`) calls
  `clerkMiddleware()` and protects `/app/**` and all `/api/projects/**`
  routes. Without real keys, **the entire app is inaccessible**.
- **Action:** Create a Clerk app at https://dashboard.clerk.com, copy the two
  keys into prod env vars.
- **Webhook:** Set up a Clerk webhook pointing at
  `/api/webhooks/clerk` (route already exists). Clerk fires `user.created` →
  the route should create a `Team` + `TeamMembership` row in Postgres.
  Verify the handler actually does this — right now it may be stubbed.
- **Google OAuth:** The design/PRD spec "Continue with Google." Enable Google
  provider in Clerk dashboard.
- **Magic links / verification emails:** Confirm Clerk sends verification
  email on signup. Test the full flow before launch.

### 1.2 AI — Anthropic [HIL]

- **Current:** `ANTHROPIC_API_KEY="sk-ant-placeholder"`. Every AI call will
  fail at runtime with a 401.
- **Action:** Create a real Anthropic API key at
  https://console.anthropic.com and set it in prod env vars. The code already
  reads `process.env.ANTHROPIC_API_KEY` in the revision route and packages.
- **Cost exposure:** The model routing in `packages/ai` uses
  `claude-sonnet-4-6` for plan/qa/code/vision tasks and
  `claude-haiku-4-5-20251001` for copy-edit. Set a hard spend limit in the
  Anthropic console until usage metering is proven correct.

### 1.3 Payments — Stripe [HIL]

- **Current:** `STRIPE_CHECKOUT_URL` and `STRIPE_CUSTOMER_PORTAL_URL` are
  hardcoded `cs_test_placeholder` / `test_placeholder` values. The checkout
  route (`/api/stripe/checkout/route.ts`) and portal route exist but likely
  call `stripe.checkout.sessions.create()` with these stubs.
- **Action:**
  1. Create a Stripe account; switch to Live mode when ready.
  2. Create products and prices: Free (free), Solo ($39/mo), Pro ($79/mo),
     Agency (custom). Note: the landing page currently shows 3 plans; the DB
     has 4 (`BillingPlan` enum). Reconcile before launch.
  3. Set `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, and
     `STRIPE_WEBHOOK_SECRET` in prod.
  4. Register the Stripe webhook endpoint (use `stripe listen --forward-to`
     locally, then set production URL in Stripe dashboard) pointing at
     `/api/webhooks/stripe` — confirm this route exists and handles
     `checkout.session.completed`, `invoice.paid`,
     `customer.subscription.updated`, `customer.subscription.deleted`.

### 1.4 GitHub App — Export Feature [HIL]

- **Current:** The Export tab shows a "GitHub Repository / Connect" button.
  The `buildGitHubExportPlan` function in `packages/ai` generates a plan
  struct but there is no actual GitHub API call anywhere.
- **Action:**
  1. Create a GitHub App at https://github.com/settings/apps.
  2. Set permissions: contents (write), pull_requests (write).
  3. Store `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_CLIENT_ID`,
     `GITHUB_CLIENT_SECRET` in prod env.
  4. Build the OAuth install flow so a user can connect their GitHub account
     and authorize the app to create repos on their behalf.
  5. Wire the "Connect" button to the install flow; wire "Push to GitHub" to
     actually call the GitHub API.

### 1.5 Production Database — PostgreSQL [HIL]

- **Current:** `DATABASE_URL="postgresql://postgres:postgres@localhost:5432/blocksmith"`.
  This is localhost only.
- **Action:**
  1. Provision a managed Postgres instance (Supabase, Neon, Railway, or
     RDS). Supabase is recommended for the dashboard and Row Level Security.
  2. Run `pnpm --filter @blocksmith/db db:migrate` against the prod URL to
     apply all 3 migration files.
  3. Set `DATABASE_URL` in production env. The `packages/db` client reads
     this env var directly.
  4. Confirm connection pooling is configured for serverless (use Supabase
     pooler or PgBouncer) — Next.js serverless functions open a new
     connection per request.

### 1.6 Production Redis [HIL]

- **Current:** `REDIS_URL="redis://localhost:6379"`. The job runner
  (`packages/jobs`) and rate limiter (`apps/web/src/lib/rate-limit.ts`) read
  this.
- **Action:** Provision Upstash Redis (serverless-friendly) or a managed
  Redis instance. Set `REDIS_URL` in prod.
- **Note:** If using Inngest for jobs, Redis may be optional for the job
  queue itself — but the rate limiter still needs it.

### 1.7 Production S3 / R2 Storage [HIL]

- **Current:** `S3_ENDPOINT="http://localhost:9000"` (Minio). Assets,
  theme ZIPs, export bundles, and share-preview artifacts have no real home.
- **Action:**
  1. Create a Cloudflare R2 bucket (or AWS S3). R2 has no egress fees,
     which matters for theme ZIP downloads.
  2. Set `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`,
     `S3_BUCKET` in prod.
  3. Configure the bucket CORS policy to allow downloads from the app
     domain.
  4. Confirm `apps/web/src/app/api/projects/[id]/assets/route.ts` uploads
     to S3 correctly and returns signed download URLs, not direct key paths.

---

## 2. App Wiring — Code Work Required

These are engineering tasks — no external accounts needed, but they are
blocking launch.

### 2.1 Dashboard (`/app`) — Hardcoded Project List

**File:** `apps/web/src/app/app/page.tsx:38–50`

The dashboard renders a single hardcoded `projects` array with one entry
`demo-interior`. No database query exists. A real user logging in sees only
the Meridian Interiors demo card, not their own projects.

**Required:**

- Make `DashboardPage` a proper async Server Component that calls
  `db.project.findMany({ where: { team: { memberships: { some: { userId } } } } })`
  using the Clerk-authenticated user ID.
- Replace the hardcoded `projects` constant with the DB result.
- Implement search/filter/sort via URL params (the UI inputs exist but
  are not wired to anything).
- Implement the per-card action menu (currently all links hardcode
  `demo-interior`).
- Add empty state for new users with zero projects.

### 2.2 New Project Wizard (`/app/new`) — No Submission

**File:** `apps/web/src/app/app/new/page.tsx`

The wizard is a static UI. It renders method options, a brief textarea, plan
preview, and architecture selector — but submitting does nothing. No `POST`
to any API route. No project is created.

**Required:**

- Wire the brief textarea to a `POST /api/projects` endpoint that creates a
  `Project` + `ProjectBrief` row, kicks off the `parseBriefToProjectSpec`
  AI job, and redirects to `/app/projects/:id/brief`.
- The URL param `?brief=Interior%20design%20firm` from landing page niche
  pills must pre-fill the brief field (the `searchParams` are already
  accepted, the pre-fill just needs to be implemented).
- The `?plan=` param from pricing CTAs must pre-select the architecture.
- Implement client-side form validation before submission.
- Show a loading/generating state while the brief is parsed.

### 2.3 Project Shell — All Data Hardcoded

**File:** `apps/web/src/components/project-shell.tsx`

This is the biggest single gap. The entire project builder (Brief, Styles,
Components, Plugins, Data, QA, Export tabs) reads from hardcoded module-level
constants:

| Constant                             | Used by            | Real source                                              |
| ------------------------------------ | ------------------ | -------------------------------------------------------- |
| `samplePhase4Manifest`               | Styles, Export     | `ThemeVersion.fileManifest` from DB                      |
| `phase4Report`                       | QA tab             | `QAReport` from DB                                       |
| `phase4ExportBundle`                 | Export tab         | Generated on-demand from DB                              |
| `phase7DepthPlan`                    | Plugins, Data tabs | AI-generated, persisted to `ProjectBrief.structuredSpec` |
| `scope`, `progress`                  | Brief tab          | `ProjectBrief.structuredSpec`, `GenerationJob.progress`  |
| `"Meridian Studio"`, `"BS-2026-041"` | Brief tab          | `Project.name`, `Project.id`                             |

**Required per tab:**

**Brief tab (`BriefWorkspace`):**

- Load `Project` + `ProjectBrief` from DB via project ID prop
- Drive Generation Progress bars from real `GenerationJob` records for the
  project (poll or SSE)
- Make "Edit brief" button actually open an editable text field that `PATCH`es
  the `ProjectBrief.rawBrief`

**Pages tab (`PagesWorkspace` / `PreviewWorkspace`):**

- Verify `PreviewWorkspace` loads the actual WordPress Playground with the
  current `ThemeVersion.fileManifest` ZIP — confirm it doesn't still use a
  hardcoded theme
- Viewport switcher must actually resize the iframe
- "Generate 3 directions" flow must exist and persist `DesignDirection`
  records; once a direction is selected, theme generation must start a real
  `GenerationJob`

**Styles tab (`StylesWorkspace`):**

- Load color palette, typography, spacing from the active `ThemeVersion`'s
  `theme.json`
- "Export theme.json / style.css / tokens.json" download buttons must
  generate and serve real files
- WCAG contrast check must run against actual theme colors, not hardcoded
  values

**Components tab (`ComponentsWorkspace`):**

- Category sidebar filter must actually filter the grid
- Search input must filter by component name/tags
- "Insert" must add the component pattern to the active page/template (or
  queue a chat revision)
- "Save to library" must create a `Component` row in DB for the team

**Plugins tab (`PluginsWorkspace`):**

- Plugin enable/disable toggles must persist state (to `ProjectBrief.structuredSpec`
  or a dedicated column)
- "Generate companion plugin" must kick off a real async job and serve the
  resulting ZIP for download

**Data tab (`DataWorkspace`):**

- CPT list and field definitions must load from the project's structured spec
- "Add CPT" / "Add field" buttons must persist changes
- "Generate sample content" must call the AI and store results
- "Apply suggested schema" must update the structured spec

**QA tab (`QaWorkspace`):**

- Must load the most recent `QAReport` from DB for the project
- Category filter pills must actually filter the issue list
- "Fix →" button must call `/api/projects/:id/revise` with the issue context
  and update the QA score

**Export tab (`ExportWorkspace`):**

- All "Download" buttons must call an API that generates and serves the real
  artifact (theme ZIP, plugin ZIP, child theme ZIP, PDF, tokens JSON)
- "Connect" GitHub button must launch the GitHub App OAuth flow
- "Share with Client" link must call an API to create a signed `ShareToken`,
  persist it to DB, and return a real URL
- Export Summary must reflect real data from the active `ThemeVersion`

### 2.4 Chat Sidebar — Partially Wired

**File:** `apps/web/src/components/project-shell.tsx:277–293`

The chat loads with 3 hardcoded seed messages (Meridian Studio demo). It does
correctly call `/api/projects/:id/revise` for new messages when `hasTheme`
is true. But:

- Seed messages are hardcoded, not loaded from `ChatMessage` DB table
- `hasTheme` is hardcoded as `useState(true)` — it should check whether a
  `ThemeVersion` exists for the project
- Message history is not persisted across page reloads (messages are local
  React state only)

**Required:**

- Load existing `ChatMessage` rows from DB on mount via `GET /api/projects/:id/messages`
- Set `hasTheme` from whether the project has any `ThemeVersion` records
- The revision route already persists assistant messages — also ensure user
  messages are persisted via the `/api/projects/:id/messages` route that
  already exists

### 2.5 Top Bar — "Share Preview" Button Non-functional

**File:** `apps/web/src/components/project-shell.tsx:594–601`

The "Share preview" button has `type="button"` and no onClick. Clicking it
does nothing.

**Required:**

- `onClick` → `POST /api/projects/:id/share` to create a `ShareToken`
- Show a modal with the generated URL and copy button
- The public page at `/p/:token` already exists — wire it to load the
  `ThemeVersion` ZIP and render a WP Playground iframe

### 2.6 Auth Webhook — Team Creation on Signup

**File:** `apps/web/src/app/api/webhooks/clerk/route.ts`

The Clerk webhook handler exists. Confirm it:

- Verifies the `svix-signature` header using `CLERK_WEBHOOK_SECRET`
- Creates a `User` row on `user.created`
- Creates a `Team` with a default name and a `TeamMembership` with role
  `owner` so new users have a team immediately
- Creates a `Subscription` row with `plan: "free"` and `status: "active"`
- Creates default `UsageCounter` rows for each `UsageMetric`

### 2.7 Stripe Webhook — Subscription State

Confirm `/api/webhooks/stripe` (may need to be created if it doesn't exist):

- `checkout.session.completed` → update `Subscription.plan` and
  `Subscription.stripeSubscriptionId`
- `invoice.paid` → create `Invoice` row
- `customer.subscription.updated` → sync plan/status changes
- `customer.subscription.deleted` → downgrade to free

### 2.8 Billing Data — Not Real

**File:** `apps/web/src/lib/billing-data.ts`

The `usageSummary` and `gateFor` functions that power the project cap
enforcement in the dashboard and the rate limiter in revision route are static
mock data. The actual `UsageCounter` table in DB is never queried.

**Required:**

- `usageSummary` must fetch the authenticated team's `UsageCounter` rows
  from DB
- `gateFor` must compare against plan limits defined per `BillingPlan`
- Increment the `generations` counter on every successful generation/revision

---

## 3. Dead Links and Missing Pages

Every one of these is a user-facing dead end.

| Location             | Broken link / element                                                           | Required action                                            |
| -------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Footer               | `/about` — page does not exist                                                  | Create `/about/page.tsx` (brief founder story, mission)    |
| Landing chat input   | "Attach brief" button — `type="button"`, no handler                             | Wire to file upload or note "coming soon"                  |
| Landing chat input   | "Import Figma" button — `type="button"`, no handler                             | Wire to Figma import flow or note "coming soon"            |
| Landing niche pills  | Link to `/signup?brief=...` — `brief` param not read in signup                  | Signup must pass `brief` to new project wizard via session |
| Landing chat arrow   | `<Link href="/signup?brief=Interior%20design%20firm">` — hardcoded single niche | Should read from the input text                            |
| Landing pricing CTAs | "Start free" / "Start Solo" / "Start Pro" all go to `/signup`                   | Pass `?plan=free/solo/pro` and pre-select plan in billing  |
| Dashboard            | `project.id = "demo-interior"` hardcoded in actions                             | Must use real project IDs from DB                          |
| Project top bar      | "Share preview" `<button>` — no action                                          | Wire to share token API (see §2.5)                         |
| Export tab           | All "Download" `<button>` — no action                                           | Wire to artifact generation API                            |
| Export tab           | "Connect" GitHub `<Button>` — no action                                         | Wire to GitHub App OAuth flow                              |
| Plugins tab          | "Generate companion plugin" `<button>` — no action                              | Wire to job API                                            |
| Data tab             | "Generate sample content" `<Button>` — no action                                | Wire to AI job                                             |
| Data tab             | "Apply suggested schema" `<button>` — no action                                 | Wire to brief update API                                   |
| Styles tab           | Download buttons — no action                                                    | Wire to file generation API                                |
| Components           | "Insert" and "Save to library" buttons — no action                              | Wire to revision / DB                                      |
| Blog                 | `/blog/page.tsx` — placeholder only                                             | Add real content or a CMS stub                             |
| Docs                 | `/docs/page.tsx` — placeholder only                                             | Add getting-started content                                |
| `/p/:token`          | Public share page — may load but likely 404s or shows nothing                   | Wire to DB ShareToken + Playground                         |

---

## 4. Design Conformance Gaps vs Figma

These are UI gaps relative to the screenshots and Figma frames.

### 4.1 Landing Page (`1:2`)

- **BuilderMockup component** uses image URLs from `https://www.figma.com/api/mcp/asset/...`.
  These are Figma-served assets that require auth and will fail in production.
  Replace with real hosted images (upload to S3/R2 or use royalty-free stock).
- **Social proof copy** "Trusted by 2,400+ WordPress professionals" and
  "4.9 / 5" are fabricated. Remove or replace with honest metrics at launch.
- **Nav `#features` anchor** works; `#how-it-works` is in the page but not in
  the nav. Add it or ensure the Figma nav matches.
- **Mobile nav** is hidden (`hidden md:flex`). No hamburger/sheet menu exists.
  The landing must be functional on mobile before launch.
- **Attach brief / Import Figma / Any niche** buttons in the hero chat input
  are decorative. At minimum, either wire them or convert them to real CTAs
  that land in the signup flow.

### 4.2 Builder Top Bar

- **Account menu / avatar** is missing from the top bar entirely. The roadmap
  (`Phase 1`) calls it out. The Figma frame shows an avatar. Every authenticated
  user needs: account settings link, team name, credits indicator, sign out.
- **"Export" button in top bar** uses both an icon and text but in the Figma
  it appears as a filled primary button. Confirm visual treatment matches.
- **Breadcrumb "Interior Design Firm"** is hardcoded. Must show the real
  project name from DB.

### 4.3 Brief Tab (`1:1721`)

- **Project name "Meridian Studio"** and all metadata fields are hardcoded
  (see §2.3). Must load from DB.
- **Generation Progress bars** are hardcoded percentages. Must reflect real
  `GenerationJob` state.
- **"Edit brief" link** (`<button type="button">`) does nothing.

### 4.4 Components Tab (`1:2388`)

- **Category sidebar** shows hardcoded categories ("Hero", "Nav", "Services",
  etc.) that don't match the Figma sidebar ("Heroes", "Navigation", "Services",
  "Portfolio", "Testimonials", "CTAs", "Blog", "Contact", "My Library").
  Update labels to match Figma exactly.
- **Category filters** are non-functional (clicking doesn't filter).
- **Component count badges** (Figma shows "2", "1", etc. next to category names)
  are missing.
- **"Generate with AI" button** at the bottom of the sidebar is missing from
  the implementation.
- **Search bar** renders but does not filter.

### 4.5 Data Tab (`1:3175`)

- Layout and CPT list match Figma well. Main gap: all data is computed from a
  static call to `buildWordPressDepthPlan()` — not from the project's DB record.
- **"Add CPT" button** renders correctly but clicking it does nothing.

### 4.6 Export Tab (`1:3981`)

- Figma shows a right panel with "Export Summary" including Theme, Architecture,
  Pages, Patterns, Plugin, QA Score, Open Issues, Version, "Ready for handoff"
  callout, and "Share with Client" section. The implementation has all of
  these but they read from `phase4ExportBundle.summary` (hardcoded).
- The **GitHub Repository card** shows the repo name from
  `phase6GitHubPlan.repository.fullName` (hardcoded). Connect button is
  non-functional.

### 4.7 Pages Tab (`1:1290`)

- Preview iframe renders (relies on `PreviewWorkspace` / WP Playground).
- **Viewport switcher** (desktop/tablet/mobile icons) renders but does not
  actually resize the iframe — confirm this works.
- **"View diff"** link exists in the right panel but the diff viewer
  (Monaco-based diff expected by PRD) is not implemented.
- **Theme Files tree** in the right panel is hardcoded. Must load from
  `ThemeVersion.fileManifest`.
- **Version history** ("v3 — current", "v2", "v1" items) is hardcoded.
  Must load `ThemeVersion` records from DB.

---

## 5. CI / GitHub / Deploy — All Missing

### 5.1 GitHub Repository [HIL]

The codebase is not on GitHub. The roadmap Phase 7.5 calls this out as
unchecked. Before anything else, push to a private GitHub repo.

**Action:**

1. Create a private GitHub repo at https://github.com/new (e.g., `blocksmith/blocksmith`)
2. `git remote add origin git@github.com:YOUR_ORG/blocksmith.git`
3. `git push -u origin codex/phase-0-foundations`
4. Open a PR to `main`, review, merge.

### 5.2 CI Pipeline [HIL]

No CI exists. Add a GitHub Actions workflow at
`.github/workflows/ci.yml` that runs on every PR:

```yaml
# runs: pnpm install → lint → typecheck → test → build
```

Protect the `main` branch: require passing CI and 1 review before merge.

### 5.3 Production Deploy [HIL]

**Recommended:** Vercel for `apps/web` (Next.js), Railway or Render for
`apps/worker` (long-running job processor).

**Action:**

1. Connect the GitHub repo to Vercel.
2. Set all production env vars in Vercel dashboard (see §1).
3. Set `NEXT_PUBLIC_APP_URL` to the production domain.
4. Configure preview deployments for each PR.
5. Add a deploy hook so merging to `main` auto-deploys.

---

## 6. Security Hardening Before Launch

These are not nice-to-haves — some are legal/trust risks.

| Risk                                      | File                                    | Required fix                                                                                                                                                                                                                           |
| ----------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **No auth on project API routes**         | `apps/web/src/app/api/projects/[id]/**` | Middleware protects the route but individual handlers don't verify the authenticated user _owns_ the project. Add `db.project.findFirst({ where: { id, team: { memberships: { some: { userId } } } } })` before acting on any project. |
| **Share links not expiry-checked**        | `apps/web/src/app/p/[token]/page.tsx`   | Must check `ShareToken.expiresAt > now()` server-side before rendering.                                                                                                                                                                |
| **No CSRF protection on mutation routes** | All `POST` API routes                   | Next.js App Router with `same-origin` cookies is mostly safe, but add an explicit `Origin` header check or use Clerk session tokens in request headers.                                                                                |
| **PHP sandbox**                           | `packages/theme-engine`                 | Generated PHP patterns must be sandboxed during QA validation. Never `eval()` or `exec()` generated PHP on the server.                                                                                                                 |
| **Signed S3 URLs**                        | Asset download endpoints                | Never expose raw S3 keys or unsigned URLs. Use pre-signed URLs with short TTLs (15 min).                                                                                                                                               |
| **Rate limiting scope**                   | `apps/web/src/lib/rate-limit.ts`        | Rate limiter uses in-memory store (not Redis) in dev. Confirm it switches to Redis in prod and that keys are scoped by authenticated user ID, not IP.                                                                                  |

---

## 7. Content / Trust Gaps

| Item             | Current state                                    | Required                                                                                                        |
| ---------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `/about` page    | 404                                              | Founder bio, mission, contact email                                                                             |
| `/blog`          | Placeholder                                      | At minimum 2–3 launch posts (what Blocksmith is, why WordPress, a demo)                                         |
| `/docs`          | Placeholder                                      | Getting started guide, FAQ, "what gets exported"                                                                |
| Privacy policy   | Page exists (`/privacy`)                         | Verify it covers: data collected, AI processing, data retention, WordPress theme ownership, share link behavior |
| Terms of service | Page exists (`/terms`)                           | Verify it covers: acceptable use, IP ownership of generated themes, abuse clause                                |
| Social proof     | "2,400+ WordPress professionals", "4.9/5" (fake) | Remove or replace with real metrics. Consider "Early Access" framing.                                           |
| Error states     | `error.tsx`, `not-found.tsx` exist               | Test they render correctly with the design system                                                               |

---

## 8. End-to-End Smoke Test Checklist

Run this manually before declaring launch-ready:

- [ ] New user signs up with email — receives verification email, confirms, lands on dashboard
- [ ] New user signs up with Google — lands on dashboard
- [ ] New team + `TeamMembership` + `Subscription (free)` + `UsageCounter` rows created in DB
- [ ] User creates new project from brief — project persisted to DB, redirected to Brief tab
- [ ] Brief tab shows real project name, brief text, and generation progress (not Meridian Studio demo)
- [ ] "Build 3 Directions" generates AI directions, shows selection UI, persists chosen direction
- [ ] Pages tab boots WordPress Playground with the generated theme — can switch viewport, click pages
- [ ] Chat revision: user types a change request → AI responds → new `ThemeVersion` created in DB → preview refreshes
- [ ] QA tab shows real score from `QAReport` in DB
- [ ] Export → "Download Theme ZIP" serves a real, installable ZIP file
- [ ] Export → "Share with Client" creates a `ShareToken`, returns a `/p/:token` URL
- [ ] `/p/:token` renders the theme in WP Playground for an anonymous user
- [ ] Upgrade to Solo plan via Stripe checkout → plan reflected in DB → project cap lifted
- [ ] Free plan user hitting project cap sees upgrade prompt, not error
- [ ] User can access Account settings, update display name, sign out

---

## 9. Priority Order for Execution

Work in this order to unblock each subsequent step:

**Week 1 — Services & Auth [HIL + code]**

1. Push repo to GitHub, create `main` branch, add CI workflow
2. Provision Supabase (Postgres) + Upstash Redis + Cloudflare R2
3. Create real Clerk app; set keys; test signup/login flow; fix webhook
4. Create Anthropic key; test one real AI call end-to-end
5. Set all prod env vars in Vercel; get first deploy live

**Week 2 — Core App Wiring** 6. Wire dashboard to real DB query 7. Wire New Project wizard to submit + create DB records + redirect 8. Wire Brief tab to load real project data 9. Wire Pages tab to generate directions, run theme generation job, boot real WP Playground 10. Wire chat to load message history from DB; fix `hasTheme` state

**Week 3 — Export, Billing, Share** 11. Wire Export tab downloads to real file generation 12. Wire "Share preview" to real `ShareToken` creation + `/p/:token` display 13. Set up Stripe; wire checkout/portal/webhooks 14. Wire billing gates to real `UsageCounter` DB query

**Week 4 — Hardening & Launch** 15. Authz audit: verify every API route checks project ownership 16. Fix all dead links (footer `/about`, landing buttons, download buttons) 17. Replace Figma-hosted images in BuilderMockup with real hosted images 18. Remove fake social proof or replace with honest "Early Access" framing 19. Run full smoke test checklist (§8) 20. Run `/launch-checklist` skill; fix anything that surfaces

---

## Appendix: Files Containing Hardcoded Data to Replace

| File                                               | Hardcoded data                                                  | Replace with                            |
| -------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------- |
| `apps/web/src/components/project-shell.tsx:72–213` | `samplePhase4Manifest`, `scope`, `progress`, seed chat messages | DB queries per project ID               |
| `apps/web/src/app/app/page.tsx:38–50`              | `projects` array (1 item, `demo-interior`)                      | `db.project.findMany()` for auth'd team |
| `apps/web/src/app/page.tsx:248`                    | "Trusted by 2,400+ WordPress professionals", "4.9 / 5"          | Remove or replace with real data        |
| `apps/web/src/app/page.tsx:549–626`                | `BuilderMockup` Figma-hosted images                             | Hosted images on S3/R2 or CDN           |
| `apps/web/src/lib/billing-data.ts`                 | `usageSummary` mock                                             | Real `UsageCounter` DB query            |
