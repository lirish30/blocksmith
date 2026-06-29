# AGENTS.md — Blocksmith

Conventions for **AI coding agents** (Claude Code, Codex, Cursor, etc.) and the
**in-product AI agents** that power Blocksmith. This file complements
[`CLAUDE.md`](CLAUDE.md) — read that first for project orientation, then this for
agent-specific rules.

> **Two meanings of "agent" in this repo — don't confuse them:**
>
> 1. **Coding agents** building the Blocksmith product (you, right now).
> 2. **Product agents** — the AI pipeline _inside_ Blocksmith that generates
>    WordPress themes for customers. Documented in
>    [PRD §8](docs/PRD.md#8-ai-layer).

---

## Part A — Rules for coding agents

### Operating loop

1. Read [`CLAUDE.md`](CLAUDE.md), [`docs/PRD.md`](docs/PRD.md),
   [`docs/design-system.md`](docs/design-system.md), and
   [`docs/screens-and-navigation.md`](docs/screens-and-navigation.md) (the
   every-link map + missing-screen specs).
2. Pick the next unchecked task in
   [`docs/implementation-roadmap.md`](docs/implementation-roadmap.md) (respect
   phase order; protect the MVP magic moment).
3. Implement → conform to design system → validate AI/external data with zod →
   review → verify against the Figma screen/flow → check the box + update the
   status line.

### Non-negotiables

- **Design fidelity:** tokens from `design-system.md` only; re-pull screens from
  Figma (key `fhR71wRQ2YOlD9xDuFxOhf`,
  [node IDs](docs/design-system.md#10-figma-reference)). No invented colors/
  spacing/components.
- **Scope discipline:** Blocksmith is a _WordPress theme studio_, not a page
  builder or generic site builder. Reject drift.
- **No dead ends:** every link, button, and CTA resolves to a real destination
  or defined behavior per
  [`docs/screens-and-navigation.md`](docs/screens-and-navigation.md); before
  landing a screen, walk its [acceptance checklist §7](docs/screens-and-navigation.md#7-no-dead-ends-checklist-acceptance).
- **Constrained generation:** the theme engine parameterizes vetted recipes +
  curated components; never freestyle PHP/CSS. Validate everything before it
  reaches the file generator.
- **Cost-aware:** cache generations, route models by task, log usage/cost,
  enforce credits.
- **Security:** authz on every team/project boundary; sandbox generated PHP;
  signed/expiring/view-only share links. Run `/security-review` on AI, export,
  billing, and PHP-handling surfaces.
- **Async by default:** generation/QA/export are jobs returning `jobId` + status
  stream.

### Repo map

`apps/web` (Next.js UI + route handlers) · `apps/worker` (jobs) ·
`packages/ai` (product agents, prompts, model router, schemas) ·
`packages/theme-engine` (generators/recipes/`theme.json`) ·
`packages/qa` (PHPCS/Theme-Check/axe + scoring) ·
`packages/components` (curated pattern library — the design moat) ·
`packages/db` (schema/client) · `packages/ui` (design-system components) ·
`packages/types` (shared zod/TS types).

### Definition of done

Implemented · matches design system · typed (strict) · reviewed · verified ·
docs + roadmap updated.

---

## Part B — The in-product agent architecture

Surfaced to users as five phases — **Plan · Design · Build · Review · Export** —
while many internal agents run behind them. Full detail in
[PRD §8](docs/PRD.md#8-ai-layer).

| Internal agent                               | Responsibility                                                     | Output (zod-validated)     |
| -------------------------------------------- | ------------------------------------------------------------------ | -------------------------- |
| Intake / Brief Parser                        | Messy brief → structured spec                                      | ProjectSpec JSON           |
| Sitemap Planner                              | Pages, hierarchy, niche-aware set                                  | Sitemap JSON               |
| Design Director                              | Visual direction, tokens, 3 directions                             | DesignTokens + Directions  |
| Theme Architect                              | Block/classic/hybrid, file tree, WP conventions                    | ThemePlan                  |
| Component Composer / Retriever               | Select + parameterize library patterns (RAG)                       | PatternSelection           |
| WordPress Code Generator                     | Templates, parts, patterns, CSS, JS, `theme.json`, `functions.php` | FileManifest               |
| Plugin Boundary Agent                        | Theme vs companion-plugin vs admin                                 | BoundaryPlan               |
| QA agents (a11y/security/perf/SEO/WP/design) | Review generated theme                                             | QAReport (issues + scores) |
| Revision Agent                               | Apply scoped chat/selection/feedback edits                         | Diff + new ThemeVersion    |

### Product-agent conventions

- **Structured outputs only** — no free text where structure is expected;
  validate + repair between chain steps.
- **Determinism via recipes** — constrain to vetted recipes + curated library;
  cache section generations; reuse design tokens.
- **Model routing by task** ([PRD §8.1](docs/PRD.md#81-model-routing-by-task)):
  high-reasoning for plan/QA, code model for files, cheap model for copy/small
  edits, vision for Figma/screenshots, embeddings for retrieval. Default to the
  latest capable Claude models for plan/code/QA.
- **Prompts** live in `packages/ai/prompts`, versioned; never inline large
  prompts in product code.
- **Trust signals are features:** emit progress, diffs, file chips, confidence
  warnings (esp. Figma import), and QA explanations — never hide the machine.

### Signature behaviors to preserve

"Build Me 3 Directions" · "This Belongs in a Plugin" (Boundary Advisor) ·
"Client Revision Translator" · "Theme Health Score" · "Make It Less AI" ·
"Agency Polish" · "Explain This Theme" · "Niche Intelligence."
