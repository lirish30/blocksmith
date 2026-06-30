# Blocksmith — Screens & Navigation Map

> The complete map of **every screen, every link, and every interactive
> element** in Blocksmith, and what each one does. This is the contract that
> guarantees no button is a dead end. Pair with [`PRD.md`](./PRD.md),
> [`design-system.md`](./design-system.md), and
> [`implementation-roadmap.md`](./implementation-roadmap.md).

> ⚠️ **MANDATORY — USE FIGMA BEFORE BUILDING ANY ✅ SCREEN.**
> For every screen marked ✅ below, run `get_design_context` from the Figma MCP
> **before writing any code**. Use the Figma node ID in [§3](#3-screen-inventory)
> and the file key `fhR71wRQ2YOlD9xDuFxOhf`. Full workflow in
> [design-system §10.1](./design-system.md#101-mandatory-figma-first-workflow-for-all-ui-implementation).
>
> ```
> get_design_context(fileKey: "fhR71wRQ2YOlD9xDuFxOhf", nodeId: "<see table §3>")
> ```
>
> For 🔲 screens (not yet in Figma), build to [design-system.md](./design-system.md)
> tokens + the specs in §5 below, then add the node ID here once designed.

**Status key:** ✅ designed in Figma · 🟡 partial/stub in prototype · 🔲 **needs
design + build** (gap to fill for a purchasable product).

> **Why this doc exists.** The Figma prototype covers the **marketing landing**
> and the **Builder** (9 tabs) for one pre-loaded project ("Interior Design
> Firm"). In the prototype, "Start free" and the Builder's "Home" button both
> just toggle between the landing page and that one project — there is **no
> dashboard, no project library, no project-setup flow, no auth, no billing, no
> account/team screens**. Those are required before real customers can sign up,
> pay, and use the product. Every 🔲 below is a gap this doc closes.

---

## 1. How navigation works

Two top-level zones, each with its own chrome:

- **Marketing zone** (public): landing, pricing, docs, blog, legal, auth.
  Light/dark marketing styling, top nav + footer.
- **App zone** (authenticated): the three-pane app shell from
  [design-system §5](./design-system.md#5-layout--the-app-shell). Split into:
  - **Account-level screens** — Dashboard/Project Library, New Project, Account,
    Billing, Team, Global Library. Shell minus the project breadcrumb; left rail
    is account nav, not chat.
  - **Project-level screens** — the Builder: Brief, Pages, Styles, Components,
    Plugins, Data, QA, Export. Full three-pane shell with chat.

**Routing model (proposed):**

```
/                         Marketing landing
/pricing /docs /blog /privacy /terms        Marketing
/login /signup /forgot /verify /reset       Auth
/app                      Dashboard (project library)   ← real "Home"
/app/new                  New Project wizard
/app/projects/:id         → redirects to /app/projects/:id/pages
/app/projects/:id/brief|pages|styles|components|plugins|data|qa|export
/app/projects/:id/health  Theme Health (or surfaced in Build)
/app/library              Global component/template library
/app/account              Account & settings
/app/billing              Plan, usage, invoices
/app/team                 Members & seats
/p/:shareToken            Public client preview (view-only, expiring)
```

---

## 2. Sitemap

```
Marketing
├── Landing (/)
├── Pricing (/pricing)
├── Docs / Help (/docs)
├── Blog (/blog)
├── Legal (/privacy, /terms)
└── Auth (/login, /signup, /forgot, /verify, /reset)

App (authenticated)
├── Dashboard / Project Library (/app)            ← "Home"
├── New Project wizard (/app/new)
├── Project (Builder) (/app/projects/:id)
│   ├── Brief
│   ├── Pages (live preview)         ← default
│   ├── Styles
│   ├── Components
│   ├── Plugins
│   ├── Data
│   ├── QA   (+ Theme Health Score)
│   └── Export
├── Global Library (/app/library)
├── Account & Settings (/app/account)
├── Billing & Usage (/app/billing)
└── Team & Members (/app/team)

Public share
└── Client preview (/p/:shareToken)
```

---

## 3. Screen inventory

`Figma node ID` — use with `get_design_context(fileKey: "fhR71wRQ2YOlD9xDuFxOhf", nodeId: "…")` before building.

| #   | Screen                          | Status | Figma node | Route                     | Purpose                                                                          |
| --- | ------------------------------- | ------ | ---------- | ------------------------- | -------------------------------------------------------------------------------- |
| 1   | Marketing landing               | ✅     | `1:2`      | `/`                       | Convert visitors; demo the loop; pricing                                         |
| 2   | Pricing page                    | 🟡     | —          | `/pricing`                | Plan comparison + checkout entry                                                 |
| 3   | Docs / Help                     | 🔲     | —          | `/docs`                   | Product docs, guides, FAQ                                                        |
| 4   | Blog                            | 🔲     | —          | `/blog`                   | Marketing/SEO content                                                            |
| 5   | Legal (Privacy/Terms)           | 🔲     | —          | `/privacy`,`/terms`       | Required for paid product                                                        |
| 6   | Sign up                         | 🔲     | —          | `/signup`                 | Create account (email + Google)                                                  |
| 7   | Log in                          | 🔲     | —          | `/login`                  | Authenticate (stub today)                                                        |
| 8   | Forgot / reset / verify         | 🔲     | —          | `/forgot`…                | Account recovery + email verify                                                  |
| 9   | **Dashboard / Project Library** | 🔲     | —          | `/app`                    | List/search projects; create new (**the missing "Home"**)                        |
| 10  | **New Project wizard**          | 🔲     | —          | `/app/new`                | Start method → intake → architecture → 3 directions (**the missing setup flow**) |
| 11  | Builder · Brief                 | ✅     | `1:1721`   | `/app/projects/:id/brief` | Project scope, progress, risks                                                   |
| 12  | Builder · Pages (preview)       | ✅     | `1:1290`   | `…/pages`                 | Live WP preview + visual edit                                                    |
| 13  | Builder · Styles                | ✅     | `1:2080`   | `…/styles`                | Generated design system + theme.json                                             |
| 14  | Builder · Components            | ✅     | `1:2388`   | `…/components`            | Pattern library (insert/save)                                                    |
| 15  | Builder · Plugins               | ✅     | `1:2803`   | `…/plugins`               | Plugin spec + Boundary Advisor                                                   |
| 16  | Builder · Data                  | ✅     | `1:3175`   | `…/data`                  | CPT + ACF fields + schema                                                        |
| 17  | Builder · QA                    | ✅     | `1:3504`   | `…/qa`                    | Health Score + issues + Fix                                                      |
| 18  | Theme Health (Build variant)    | ✅     | `1:4457`   | `…/health`                | Score beside preview                                                             |
| 19  | Builder · Export                | ✅     | `1:3981`   | `…/export`                | Packages + docs + share link                                                     |
| 20  | Global Library                  | 🔲     | —          | `/app/library`            | Niche starters + agency private library                                          |
| 21  | Account & Settings              | 🔲     | —          | `/app/account`            | Profile, password, prefs, danger zone                                            |
| 22  | Billing & Usage                 | 🔲     | —          | `/app/billing`            | Plan, credits, invoices, payment                                                 |
| 23  | Team & Members                  | 🔲     | —          | `/app/team`               | Invite, roles, seats (Agency+)                                                   |
| 24  | Client preview (public)         | 🔲     | —          | `/p/:token`               | View-only theme + comments/approve                                               |
| 25  | System states (global)          | 🔲     | —          | —                         | Empty, loading, error, 404, modals, toasts                                       |

---

## 4. Link & element map — designed screens

Every interactive element and its destination/behavior. (Verified against the
Figma prototype.)

> **Before implementing any section in §4**, call `get_design_context` on the
> screen's node ID (from §3 above). The reference code and screenshot it returns
> are the implementation spec for that screen's layout, components, and copy.

### 4.1 Marketing landing (`/`) ✅ — Figma node `1:2`

> Pull design: `get_design_context(fileKey: "fhR71wRQ2YOlD9xDuFxOhf", nodeId: "1:2")`
>
> **Layout:** Full-width dark hero with blue radial glow behind headline.
> Sections top-to-bottom: Nav → Hero (headline + prompt input + niche chips) →
> How-it-works demo (animated loop screenshots) → Feature stats row →
> "From brief to browser preview" section → Social proof / testimonials →
> Pricing cards → Final CTA banner → Footer.

| Element                                                                        | Action                                                                           |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Logo                                                                           | → `/`                                                                            |
| Features (nav)                                                                 | scroll to features section                                                       |
| Pricing (nav)                                                                  | → `/pricing` (or scroll to pricing)                                              |
| Docs (nav)                                                                     | → `/docs`                                                                        |
| Blog (nav)                                                                     | → `/blog`                                                                        |
| **Log in**                                                                     | → `/login` _(stub today)_                                                        |
| **Start free** (nav + hero + final CTA)                                        | if signed-out → `/signup`; if signed-in → `/app/new`                             |
| Hero prompt textbox                                                            | captures first brief; on submit → `/signup` then carries prompt into New Project |
| Attach brief / Import Figma                                                    | open file/URL pickers; carry into New Project                                    |
| Any niche (dropdown)                                                           | filter the demo + preselect niche for New Project                                |
| Niche chips (Interior design, Law firm, Restaurant, Portfolio agency, Med spa) | preselect niche + example brief → New Project                                    |
| Embedded demo: Open Builder                                                    | → `/signup` (or `/app/new`)                                                      |
| Demo viewport toggles, Fix →, Export theme, Push to GitHub                     | inert demo affordances (no nav)                                                  |
| Pricing CTAs: Start free / Start Solo / Start Pro / Start Agency               | → `/signup?plan=…` then checkout                                                 |
| Footer: Privacy / Terms / Docs                                                 | → respective routes                                                              |

### 4.2 Builder top bar (all project tabs) ✅ — shared shell across nodes `1:1290`, `1:1721`, `1:2080`, `1:2388`, `1:2803`, `1:3175`, `1:3504`, `1:3981`

> The top bar is identical across all Builder tabs. Pull any Builder screen's
> node to see it. The shell is: `44px` top bar → left chat sidebar `~300px` →
> center workspace → optional right context panel `~280px`.

| Element                                                                  | Action                                                                |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| ◀ Home                                                                   | → `/app` (**Dashboard** — today it wrongly returns to marketing; fix) |
| Logo                                                                     | → `/app`                                                              |
| Breadcrumb (project name)                                                | open project switcher dropdown (recent projects + "All projects")     |
| Tabs: Brief · Pages · Styles · Components · Plugins · Data · QA · Export | switch center workspace (`…/{tab}`)                                   |
| Share preview                                                            | open Share dialog → create/copy `/p/:token` link (see 5.8)            |
| Export (top-right)                                                       | jump to Export tab                                                    |
| (add) User avatar menu                                                   | Account, Billing, Team, Theme, Log out                                |

### 4.3 Builder left chat (persistent) ✅ — visible in all Builder nodes

| Element                                                          | Action                       |
| ---------------------------------------------------------------- | ---------------------------- |
| Sub-tabs: Build · Edit · Explain · QA · Export                   | switch chat mode/context     |
| Message file chips (e.g. `theme.json`)                           | open that file in code view  |
| Input "Refine the theme…" + send                                 | submit revision → job → diff |
| Quick actions: Make it more premium · Show diff · 3 alternatives | prefilled revision commands  |
| User avatar on message                                           | (no-op / hover identity)     |

### 4.4 Brief tab ✅ — Figma node `1:1721`

> Pull design: `get_design_context(fileKey: "fhR71wRQ2YOlD9xDuFxOhf", nodeId: "1:1721")`
>
> **Layout:** Left chat | Center: editable project/client identity, theme image
> upload, architecture/dates, and raw client brief | Right: editable Project
> Scope (business type, target audience, site goal, budget), sitemap,
> technical requirements, risks, and a quick CPT summary for the generated
> WordPress starter theme.

| Element        | Action                                                                       |
| -------------- | ---------------------------------------------------------------------------- |
| "Active" badge | status indicator                                                             |
| Save           | PATCH project name, client, raw brief, sitemap, scope, brand, plugins, risks |
| Theme image    | upload project image asset for generated theme imagery                       |
| CPT summary    | shows detected CPTs; "Edit in Data" opens Data tab                           |

### 4.5 Pages (preview) tab ✅ — Figma node `1:1290` (Build) · `1:4457` (Health Score variant)

> Pull design: `get_design_context(fileKey: "fhR71wRQ2YOlD9xDuFxOhf", nodeId: "1:1290")`
>
> **Layout:** Left chat | Center: live WordPress Playground iframe (full height)
> showing the generated theme preview | Right: file tree panel (templates/,
> patterns/, theme files). The Theme Health Score variant (`1:4457`) surfaces
> the score in the left sidebar below the chat.

| Element                                                                 | Action                                                                                                                        |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Preview / Inspect / Structure (/ Responsive / Compare / Comments) modes | switch canvas mode                                                                                                            |
| Viewport: desktop / tablet / mobile                                     | resize preview                                                                                                                |
| Click a section in preview                                              | select → becomes AI edit context                                                                                              |
| Selected section: Regenerate + 3                                        | create a new ThemeVersion from the latest manifest, replacing that block pattern with the first of 3 constrained alternatives |
| Right file tree nodes (`templates/`, `patterns/`, `front-page.html`…)   | open file in code view                                                                                                        |
| View diff                                                               | open latest diff                                                                                                              |
| Page switcher                                                           | navigate preview between pages                                                                                                |

### 4.6 Styles tab ✅ — Figma node `1:2080`

> Pull design: `get_design_context(fileKey: "fhR71wRQ2YOlD9xDuFxOhf", nodeId: "1:2080")`
>
> **Layout:** Left chat | Center: left subnav (Colors/Typography/Spacing/
> Borders/Components/Motion) + main area showing generated color palette in a
> 4-up swatch grid ("COLOR PALETTE — EXTRACTED FROM BRAND ASSETS") + editable
> typography/spacing subviews + WCAG AA contrast check panel | Right: read-only
> `theme.json` code preview + export links (theme.json · style.css ·
> tokens.json).

| Element                                                                 | Action                                             |
| ----------------------------------------------------------------------- | -------------------------------------------------- |
| Left nav: Colors · Typography · Spacing · Borders · Components · Motion | switch style category                              |
| Color swatches                                                          | edit token color                                   |
| Typography / Spacing fields                                             | edit generated theme token values                  |
| Save styles                                                             | PATCH active `theme.json` and refresh project data |
| Contrast check rows                                                     | informational; link to failing usages              |
| theme.json preview (right)                                              | read-only code; scrollable                         |
| Export: theme.json · style.css · tokens.json                            | download token files                               |

### 4.7 Components tab ✅ — Figma node `1:2388`

> Pull design: `get_design_context(fileKey: "fhR71wRQ2YOlD9xDuFxOhf", nodeId: "1:2388")`
>
> **Layout:** Left chat | Center: full-width dark card grid of pattern/section
> cards. Cards have a 16:9 preview image thumbnail, section name, and meta.
> Shown patterns include: Hero (Editorial), Hero Quiet, Header Navigation,
> Project Masonry, Services Grid, Service Brief, etc.

| Element                    | Action                                                 |
| -------------------------- | ------------------------------------------------------ |
| Pattern cards (grid)       | hover preview; click → insert into theme / open detail |
| (per card) Save to library | save to agency private library                         |
| Category filter / search   | filter library                                         |

### 4.8 Plugins tab ✅ — Figma node `1:2803`

> Pull design: `get_design_context(fileKey: "fhR71wRQ2YOlD9xDuFxOhf", nodeId: "1:2803")`
>
> **Layout:** Left chat | Center: "PLUGINS — 3 ACTIVE" label + scrollable list
> of plugin cards (ACF Pro, Gravity Forms, Rank Math SEO, WP Rocket, Polylang,
> WooCommerce). Each card: plugin name + "Configured" badge + toggle switch +
> description + role tag chips (Data/Forms/SEO/Performance/i18n) + integration
> arrow chip | Right: Plugin Boundary Advisor panel (Theme Handles / Companion
> Plugin Handles lists) + "Companion Plugin Required" callout card.

| Element                                                                           | Action                             |
| --------------------------------------------------------------------------------- | ---------------------------------- |
| Plugin toggles (ACF, Gravity Forms, Rank Math, WP Rocket, Polylang, WooCommerce…) | enable/disable in project spec     |
| Role tag chips / "Configured" badge                                               | status                             |
| Plugin Boundary Advisor (Theme vs Companion lists)                                | informational                      |
| Companion Plugin Required → Generate companion plugin                             | scaffold companion plugin → Export |

### 4.9 Data tab ✅ — Figma node `1:3175`

> Pull design: `get_design_context(fileKey: "fhR71wRQ2YOlD9xDuFxOhf", nodeId: "1:3175")`
>
> **Layout:** Left chat | Center: two-column — left: "CUSTOM POST TYPES" list
> (Projects 8f/12e, Services 5f/6e, Testimonials 4f/9e, Team 6f/0e) + Add CPT
> button | Right: field definition table for the selected CPT showing Field Name
> (mono), Type, Required/Optional columns + gear action + Add field row +
> Schema Recommendation card at bottom.

| Element                                        | Action                                                     |
| ---------------------------------------------- | ---------------------------------------------------------- |
| CPT list (Projects/Services/Testimonials/Team) | select CPT                                                 |
| Add CPT                                        | seed Projects/Services CPT requirements in structured spec |
| Field rows + gear                              | edit field (type, required, taxonomy/relationship)         |
| Add field                                      | add field to CPT                                           |
| Generate sample content                        | create demo entries                                        |
| Schema Recommendation                          | apply suggested schema                                     |

### 4.10 QA tab + Theme Health ✅ — Figma node `1:3504` (QA) · `1:4457` (Health in Build)

> Pull design: `get_design_context(fileKey: "fhR71wRQ2YOlD9xDuFxOhf", nodeId: "1:3504")`
>
> **Layout:** Left chat | Center: top row = Theme Health Score big number (89)
>
> - 6 category cards (Design 92, WordPress 95, Accessibility 88, Performance 84,
>   SEO 78, Security 96) each with icon + score + thin progress bar | Below:
>   filter pill row (All/Design/WordPress/Accessibility/Performance/SEO/Security) +
>   issue list. Each issue row: severity icon + title + category + file tag + Fix →
>   button + description.

| Element                                                                                         | Action                                       |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Theme Health Score + 6 category cards (Design/WordPress/Accessibility/Performance/SEO/Security) | drill into category                          |
| Filter pills (All/…)                                                                            | filter issues                                |
| Issue row                                                                                       | expand detail (file, explanation)            |
| **Fix →**                                                                                       | apply scoped one-click fix → diff → re-score |

### 4.11 Export tab ✅ — Figma node `1:3981`

> Pull design: `get_design_context(fileKey: "fhR71wRQ2YOlD9xDuFxOhf", nodeId: "1:3981")`
>
> **Layout:** Left chat | Center: "EXPORT PACKAGES" section — Theme ZIP card,
> Companion Plugin ZIP card, Child Theme ZIP card, GitHub Repository card
> (Connect button) | "GENERATED DOCUMENTS" section — Install Guide, Client
> Editor Guide, QA Report PDF, Design Token File (each with Download + Preview
> buttons) | Right: Export Summary panel (theme name, architecture, pages,
> patterns, QA score, version, open issues) + "Ready for handoff" status +
> Share with client (copy link).

| Element                                                                                                   | Action                                |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Download: Theme ZIP / Companion Plugin ZIP / Child Theme ZIP                                              | build + download artifact             |
| GitHub Repository → Connect                                                                               | OAuth GitHub App → create repo → push |
| Generated docs (Install Guide, Client Editor Guide, QA Report PDF, Design Token File): Download / Preview | build + download/preview              |
| Export Summary                                                                                            | read-only manifest                    |
| Ready for handoff                                                                                         | status                                |
| Share with client (copy link)                                                                             | create/copy `/p/:token`               |

---

## 5. New screens to design + build (the gaps) 🔲

Each section is a spec for a screen the product needs but the prototype lacks.
All use the [design system](./design-system.md).

### 5.1 Auth — Sign up / Log in / Recovery (`/signup`, `/login`, `/forgot`, `/reset`, `/verify`)

- **Sign up:** email + password, **Continue with Google**, accept ToS; carries
  any `?plan=` and any landing-page prompt/brief through to New Project.
- **Log in:** email/password + Google; "forgot password" link.
- **Recovery:** forgot → email; reset (token); verify email (token).
- States: validation errors, wrong credentials, unverified email, rate-limited.
- On success: → `/app` (or → `/app/new` if arriving from a CTA with a prompt).

### 5.2 Dashboard / Project Library (`/app`) — the real "Home"

The screen the Builder's "Home" button should open.

- **Header:** "Your projects", search, sort/filter (status, client, date),
  **+ New project** (primary → `/app/new`).
- **Project grid/list cards:** thumbnail (theme preview), project + client name,
  architecture badge, status (Draft/In progress/QA/Ready/Exported), Theme Health
  Score, last edited. Card click → `/app/projects/:id/pages`. Card overflow
  menu: Open, Rename, Duplicate, Share preview, Export, Archive, Delete.
- **Empty state** (no projects): big "Start your first theme" → New Project.
- **Sidebar/account nav:** Projects, Library, Team, Billing, Account.
- **Plan/credits indicator** (e.g. "82 / 100 generations") → `/app/billing`.
- Respect plan project caps (Free=1, Solo=5, Pro=20, Agency=100); show
  upgrade prompt when at cap.

### 5.3 New Project wizard (`/app/new`) — the missing setup flow

Turns the [core loop's Plan step](./PRD.md#3-core-product-loop) into UI.
**Step 1 — Start method:** Blank · **Start from brief** · **Import Figma** ·
Upload screenshots · **Niche starter** · Import existing site URL · Upload brand
kit. (Landing prompt/niche/brief pre-fills here.)
**Step 2 — Guided intake:** business type, audience, site goal, pages, brand
tone/style, functionality, forms, blog, WooCommerce, multilingual, SEO/local,
accessibility, output type. (Intake agent structures the brief.)
**Step 3 — Architecture:** Block theme / FSE (default) · Hybrid ACF · (later
targets disabled with "coming soon").
**Step 4 — Build plan review:** AI shows sitemap, templates, sections, global
styles, CPTs, plugins, file tree, **risks & assumptions** → user approves.
**Step 5 — 3 directions:** "Build Me 3 Directions" → pick one (or merge) →
generate → redirect to `/app/projects/:id/pages`.

- States: generation in-progress (progress per phase), generation failed
  (retry), out-of-credits (→ upgrade).

### 5.4 Account & Settings (`/app/account`)

Profile (name, email, avatar), change password, connected accounts (Google,
GitHub), notification preferences, default theme architecture, danger zone
(delete account + data export). Tabs or sections.

### 5.5 Billing & Usage (`/app/billing`)

Current plan + **usage/credits meter** (generations, projects, seats), upgrade/
downgrade (→ Stripe checkout/portal), payment method, invoices/receipts,
add-on purchases (extra credits/preview envs/Figma imports). Enforce
[pricing tiers & limits](./PRD.md#12-pricing-product-requirement). Out-of-credits
and upgrade-required modals deep-link here.

### 5.6 Team & Members (`/app/team`) — Agency/Studio

Member list + roles (Owner/Admin/Member), invite by email, pending invites,
seat usage vs plan, remove member, team brand settings, shared library access.
Gated by plan; non-Agency sees an upgrade teaser.

### 5.7 Global Library (`/app/library`)

Account-level (not per-project) library: **niche starter packs**, **agency
private library** (saved heroes, grids, footers, page recipes, brand systems),
search/tag/category, preview, "use in project". (Marketplace packs slot in here
later.)

### 5.8 Client preview (public) (`/p/:shareToken`)

The view-only link from "Share preview". Renders the theme (WordPress
Playground), desktop/tablet/mobile toggle, **client comments** + **Approve**
(Agency), Blocksmith-branded (white-label on Agency+), expiry notice, no edit/
export. Auth-less but token-gated; expired-link state.

---

## 6. Global system states & cross-cutting UI 🔲

Required for a professional, paying-customer-grade product:

- **Empty states** for every list (projects, components, CPTs, QA issues, team,
  invoices) with a clear primary action.
- **Loading/generation:** skeletons + per-phase progress (Plan/Design/Build/
  Review/Export); never a frozen screen during async jobs.
- **Errors:** job failed (retry + explanation), network error, save failed,
  generation timeout, preview build failed.
- **Permission/limit modals:** out-of-credits, project cap reached, seat limit,
  feature gated → upgrade (deep-link to Billing).
- **Toasts** (sonner): success/error/info for saves, exports, copies, invites.
- **Confirm dialogs** for destructive actions (delete project, remove member,
  reset, delete account).
- **404 / not-found** and **no-access** pages.
- **Onboarding:** first-run guided tour highlighting chat, preview, tabs, QA,
  Export.
- **Command palette / search** (optional, pro feel): jump to project/tab/action.
- **Account menu** (avatar) present in every app screen: Account, Billing, Team,
  Theme, Help, Log out.

---

## 7. "No dead ends" checklist (acceptance)

For the product to be customer-ready, **every** item must resolve to a real
destination or defined behavior:

- [x] Builder "Home" → Dashboard (not marketing).
- [x] "Log in" / "Start free" / "Open Builder" → real auth/app routes.
- [x] Every pricing CTA → signup + checkout for that plan.
- [x] New project is reachable and completes end-to-end (no pre-baked project).
- [x] Every marketing nav/footer link → a real page (Docs, Blog, Legal).
- [x] Account menu present on every app screen with working items.
- [x] Every list has an empty state; every async action has loading + error.
- [x] Out-of-credits / plan-cap / gated-feature all route to Billing.
- [x] Share preview produces a working public client link.
- [x] Every "Generate/Fix/Export/Download/Connect" button triggers a real job
      and reports success/failure.
