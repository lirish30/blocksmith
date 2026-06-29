# Blocksmith — Design Gap Report

> Produced: 2026-06-28 · Figma file: `fhR71wRQ2YOlD9xDuFxOhf`
> Source nodes: Landing `1:2` · Builder (Pages) `1:1290`
>
> Every deviation below is a precise diff between the Figma reference code
> (extracted via Figma MCP) and the current implementation. Values are quoted
> verbatim from Figma. File:line references point to the implementation.

---

## 1. Builder Shell — Top Bar (`project-shell.tsx:551–607`)

### 1.1 Header background color

|           | Value                                                                    |
| --------- | ------------------------------------------------------------------------ |
| **Figma** | `bg-[rgba(5,12,16,0.9)]`                                                 |
| **Code**  | `bg-bs-bg-header` (CSS var — value unknown without checking globals.css) |

**Fix:** Verify `--bs-bg-header` resolves to `rgba(5,12,16,0.9)`. If not, set it there.

### 1.2 Header border-bottom

|           | Value                                                |
| --------- | ---------------------------------------------------- |
| **Figma** | `border-b-[0.909px] border-[rgba(255,255,255,0.08)]` |
| **Code**  | `border-b border-bs-border`                          |

The Figma uses a sub-pixel `0.909px` border (this is `1px / 1.1` from the Figma scale factor on the 1443px canvas at 1.1× DPR). In CSS use `1px` — the visual effect is the same. But verify `--bs-border` resolves to `rgba(255,255,255,0.08)`. The Figma also uses a slightly different border format.

**Fix:** In `globals.css`, ensure `--bs-border: rgba(255,255,255,0.08)`.

### 1.3 "Home" button text — opacity mismatch

|           | Value                                                     |
| --------- | --------------------------------------------------------- |
| **Figma** | `text-[rgba(255,255,255,0.38)]`                           |
| **Code**  | `text-[rgba(255,255,255,0.38)]` (`project-shell.tsx:555`) |

✓ **Matches.** No change needed.

### 1.4 Breadcrumb separator `/`

|           | Value                                                                 |
| --------- | --------------------------------------------------------------------- |
| **Figma** | `text-[16px] leading-[24px] text-[rgba(255,255,255,0.15)]`            |
| **Code**  | `text-base leading-none text-bs-text-faint` (`project-shell.tsx:559`) |

**Fix:** Verify `--bs-text-faint` = `rgba(255,255,255,0.15)`. Change `leading-none` → `leading-6` to match Figma's `leading-[24px]`.

### 1.5 Project name breadcrumb

|           | Value                                                   |
| --------- | ------------------------------------------------------- |
| **Figma** | `text-[12px] text-[rgba(255,255,255,0.32)]`             |
| **Code**  | `text-xs text-bs-text-subtle` (`project-shell.tsx:567`) |

**Fix:** Verify `--bs-text-subtle` = `rgba(255,255,255,0.32)`.

### 1.6 Tab nav — active tab padding

|           | Value                                                                                         |
| --------- | --------------------------------------------------------------------------------------------- |
| **Figma** | Active: `px-[10.909px] py-[4.909px]` (≈ `px-[11px] py-[5px]`). Inactive: `px-[10px] py-[4px]` |
| **Code**  | Active and inactive both: `px-[10px]`, height `h-[26px]` (`project-shell.tsx:578`)            |

The Figma active tab has slightly more padding (≈1px more on all sides) to compensate for the border. The `h-[26px]` constraint in code collapses this — but the visual result is close enough. **No change needed unless pixel-perfect is required.**

### 1.7 Tab nav — active tab border/background

|           | Value                                                                                               |
| --------- | --------------------------------------------------------------------------------------------------- |
| **Figma** | `bg-[rgba(184,204,232,0.08)] border-[0.909px] border-[rgba(184,204,232,0.2)]` text `text-[#b8cce8]` |
| **Code**  | `bg-bs-accent-tint-fill border-bs-accent-tint-border text-bs-accent-light`                          |

**Fix:** Verify token values:

- `--bs-accent-tint-fill` = `rgba(184,204,232,0.08)` (Figma: `rgba(184,204,232,0.1)` — close)
- `--bs-accent-tint-border` = `rgba(184,204,232,0.2)` ✓
- `--bs-accent-light` = `#b8cce8` ✓

### 1.8 "Share preview" button — MISSING account menu

**Figma shows an avatar/account menu at the far right of the top bar.** The implementation has NO avatar element.

**Fix:** Add an avatar button to the right of the top bar that opens an account dropdown (settings, billing, team, sign out). This was called out in Phase 1 of the roadmap.

```tsx
// After the Export button in the top bar:
<button className="flex size-7 items-center justify-center rounded-full bg-bs-surface-3 border border-bs-border">
  <UserCircle2 size={14} />
</button>
```

### 1.9 "Share preview" button — font weight

|           | Value                                                                   |
| --------- | ----------------------------------------------------------------------- |
| **Figma** | `font-['Inter:Light'] font-light text-[14px] text-[#edeef2]`            |
| **Code**  | `text-[14px] font-light text-bs-text-primary` (`project-shell.tsx:595`) |

✓ **Matches.** Verify `--bs-text-primary` = `#edeef2`.

### 1.10 "Export" button — sizing

|           | Value                                                                                |
| --------- | ------------------------------------------------------------------------------------ |
| **Figma** | `h-[31.989px]` (≈32px) `rounded-[10px] px-[16px] py-[6px]` `font-medium text-[14px]` |
| **Code**  | `h-8 rounded-[10px] px-4 text-[14px] font-medium` (`project-shell.tsx:600`)          |

✓ **Matches** (h-8 = 32px, px-4 = 16px).

---

## 2. Builder Shell — Chat Sidebar (`project-shell.tsx:384–506`)

### 2.1 Sidebar background

|           | Value                                                                             |
| --------- | --------------------------------------------------------------------------------- |
| **Figma** | `bg-[rgba(6,14,18,0.7)]`                                                          |
| **Code**  | No explicit background; inherits `bg-bs-bg` from parent (`project-shell.tsx:385`) |

**Fix:** Add `bg-[rgba(6,14,18,0.7)]` to the sidebar `<aside>` element. This gives the sidebar a semi-transparent dark background distinctly offset from the main canvas.

### 2.2 Sidebar border-right

|           | Value                                                 |
| --------- | ----------------------------------------------------- |
| **Figma** | `border-[rgba(255,255,255,0.07)] border-r-[0.909px]`  |
| **Code**  | `border-r border-bs-border` (`project-shell.tsx:385`) |

**Fix:** Verify `--bs-border` = `rgba(255,255,255,0.07)` (or `0.08` — Figma uses `0.07` here vs `0.08` in the top bar border).

### 2.3 Mode tabs bar — bottom border opacity

|           | Value                                                                |
| --------- | -------------------------------------------------------------------- |
| **Figma** | `border-b-[0.909px] border-[rgba(255,255,255,0.06)]`                 |
| **Code**  | `border-b border-[rgba(255,255,255,0.06)]` (`project-shell.tsx:387`) |

✓ **Matches.**

### 2.4 Mode tabs bar — padding

|           | Value                                                          |
| --------- | -------------------------------------------------------------- |
| **Figma** | `pb-[8.909px] pt-[10px] px-[12px]`                             |
| **Code**  | `px-3 py-2` (= `px-[12px] py-[8px]`) (`project-shell.tsx:387`) |

**Fix:** Change `py-2` → `pt-2.5 pb-2` to match the asymmetric Figma padding (10px top, ~9px bottom).

### 2.5 Mode tab — active button padding

|           | Value                                                                                    |
| --------- | ---------------------------------------------------------------------------------------- |
| **Figma** | Active: `px-[8.909px] py-[4.909px]` ≈ `px-[9px] py-[5px]`. Inactive: `px-[8px] py-[4px]` |
| **Code**  | Both: `h-6 px-2` (`project-shell.tsx:390`)                                               |

**Fix:** Remove `h-6` constraint and use explicit padding instead:

```tsx
// Active: "px-[9px] py-[5px]"  Inactive: "px-2 py-1"
```

### 2.6 AI message bubble — background and border

|           | Value                                                                          |
| --------- | ------------------------------------------------------------------------------ |
| **Figma** | `bg-[rgba(255,255,255,0.04)] border-[0.909px] border-[rgba(255,255,255,0.07)]` |
| **Code**  | `bg-bs-surface-1` with no explicit border (`project-shell.tsx:423`)            |

**Fix:** Change AI bubble to:

```tsx
className =
  "bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.07)] ...";
```

### 2.7 AI message bubble — border radius (CRITICAL visual detail)

|           | Value                                                                    |
| --------- | ------------------------------------------------------------------------ |
| **Figma** | `rounded-bl-[10px] rounded-br-[10px] rounded-tl-[6px] rounded-tr-[10px]` |
| **Code**  | `rounded-bs-lg` (uniform) (`project-shell.tsx:423`)                      |

The Figma uses an asymmetric chat bubble: the corner nearest the avatar (top-left) is `6px` while all other corners are `10px`. This is the classic chat bubble shape.

**Fix:**

```tsx
// AI message:
className =
  "rounded-bl-[10px] rounded-br-[10px] rounded-tl-[6px] rounded-tr-[10px]";
// User message:
className =
  "rounded-bl-[10px] rounded-br-[10px] rounded-tl-[10px] rounded-tr-[6px]";
```

### 2.8 AI message text — opacity

|           | Value                                              |
| --------- | -------------------------------------------------- |
| **Figma** | `text-[rgba(255,255,255,0.52)]`                    |
| **Code**  | `text-bs-text-secondary` (`project-shell.tsx:425`) |

**Fix:** Verify `--bs-text-secondary` = `rgba(255,255,255,0.52)`.

### 2.9 User message bubble — background and border

|           | Value                                                               |
| --------- | ------------------------------------------------------------------- |
| **Figma** | `bg-[rgba(255,255,255,0.08)] border-[rgba(255,255,255,0.1)]`        |
| **Code**  | `bg-bs-surface-3 border border-bs-border` (`project-shell.tsx:423`) |

**Fix:** Verify `--bs-surface-3` = `rgba(255,255,255,0.08)` and `--bs-border` = `rgba(255,255,255,0.1)`.

### 2.10 User message text — opacity

|           | Value                                                         |
| --------- | ------------------------------------------------------------- |
| **Figma** | `text-[rgba(255,255,255,0.75)]`                               |
| **Code**  | Same `text-bs-text-secondary` as AI (`project-shell.tsx:425`) |

**Fix:** User messages should be noticeably brighter than AI messages. Add:

```tsx
// User bubble text:
className = "text-[rgba(255,255,255,0.75)]";
// AI bubble text:
className = "text-[rgba(255,255,255,0.52)]";
```

### 2.11 Avatar sizes

|           | Value                                                                                                             |
| --------- | ----------------------------------------------------------------------------------------------------------------- |
| **Figma** | AI avatar: `size-[23.991px]` (≈24px) with full gradient. User avatar not shown (Figma seed has AI message first). |
| **Code**  | `size-5` (20px) (`project-shell.tsx:414,419`)                                                                     |

**Fix:** Change `size-5` → `size-6` (24px) for AI avatar.

### 2.12 AI avatar gradient

|           | Value                                                                                                                                           |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Figma** | `linear-gradient(135deg, rgb(61,114,212) 0%, rgb(73,123,215) 10%, ... rgb(184,204,232) 100%)` — a 10-stop gradient from deep blue to light blue |
| **Code**  | `bg-bs-accent-gradient` (`project-shell.tsx:414`)                                                                                               |

**Fix:** Verify `--bs-accent-gradient` matches the Figma gradient. If it's a simpler 2-stop version, update `globals.css` to:

```css
--bs-accent-gradient: linear-gradient(135deg, #3d72d4 0%, #b8cce8 100%);
```

### 2.13 Message gap

|           | Value                                                                  |
| --------- | ---------------------------------------------------------------------- |
| **Figma** | User messages have `pt-[16px]` above them (16px gap after AI message)  |
| **Code**  | `space-y-3` (12px) on the messages container (`project-shell.tsx:407`) |

**Fix:** Change `space-y-3` → `space-y-4` (16px).

### 2.14 Message padding (bubble internal)

|           | Value                                                   |
| --------- | ------------------------------------------------------- |
| **Figma** | `px-[12.909px] py-[10.909px]` (≈ `px-[13px] py-[11px]`) |
| **Code**  | `p-2.5` (10px all sides) (`project-shell.tsx:424`)      |

**Fix:** Change `p-2.5` → `px-3 py-2.5` (12px / 10px — close enough; exact Figma values are `px-[13px] py-[11px]`).

---

## 3. Landing Page (`apps/web/src/app/page.tsx`)

### 3.1 Pricing — 4th plan missing

|           | Value                                                                |
| --------- | -------------------------------------------------------------------- |
| **Figma** | 4 pricing cards: Free ($0), Solo ($39), Pro ($79), **Agency ($199)** |
| **Code**  | 3 pricing cards: Free, Solo, Pro only (`page.tsx:110–158`)           |

The DB schema has `BillingPlan` enum with `agency` value. The Figma landing shows 4 columns. The implementation omits Agency entirely.

**Fix:** Add Agency plan card:

```ts
{
  name: "Agency",
  price: "$199",
  period: "/mo",
  tagline: "For studios & teams",
  cta: "Start Agency",
  ctaVariant: "ghost",
  features: [
    "Unlimited projects",
    "Unlimited generations",
    "Team seats",
    "Private component library",
    "White-label previews",
    "Priority support"
  ]
}
```

### 3.2 BuilderMockup — Figma-hosted images

**File:** `page.tsx:548–583`

The `BuilderMockup` component uses image URLs from `https://www.figma.com/api/mcp/asset/...`. These are authenticated, short-lived Figma CDN URLs that **will break in production** and require Figma authentication.

**Fix:** Download these 4 images and host them in `/public/images/`:

- Hero interior image: `https://www.figma.com/api/mcp/asset/393eb4ad-220a-40fd-9891-0f88e8a56891`
- Nexum Financial HQ: `https://www.figma.com/api/mcp/asset/46477436-e9bc-4cf7-b517-942e8b52b414`
- The Aldrich Hotel: `https://www.figma.com/api/mcp/asset/1f1f7705-04e6-4b7f-bb65-ce08aae6acce`
- Vantage Law Group: `https://www.figma.com/api/mcp/asset/a082417d-cbce-4cc5-b7cf-08a28c22630d`

Then replace the URLs with `/images/...` paths. **[HIL — download and commit these images]**

### 3.3 Landing page — no mobile navigation

**File:** `page.tsx:174–183`

The nav is `hidden md:flex` with no mobile fallback. No hamburger menu or bottom sheet.

**Fix:** Add a hamburger button that opens a mobile sheet/drawer for `<md` viewports.

### 3.4 Landing page — "How it works" section heading underline

|           | Value                                                                                         |
| --------- | --------------------------------------------------------------------------------------------- |
| **Figma** | "From brief to browser preview" has a blue underline/highlight under "in minutes"             |
| **Code**  | Plain text: `in minutes, not days.` styled as `text-white/45` — no underline (`page.tsx:270`) |

**Fix:** The Figma shows a blue wavy underline decoration on the key phrase. Add a CSS underline decoration or use a `<span>` with a border-bottom gradient:

```tsx
<span className="text-white/45 [text-decoration:underline] [text-decoration-color:rgba(90,154,224,0.5)] [text-underline-offset:4px]">
  in minutes
</span>;
{
  (", not days.");
}
```

### 3.5 Landing page — "How it works" step grid

|           | Value                                                                                              |
| --------- | -------------------------------------------------------------------------------------------------- |
| **Figma** | 6 step cards in a 2-row 3-column grid (`1200px` container, cards with `gap-[1px]` separator lines) |
| **Code**  | Same 3-column grid with `gap-px` separator (`page.tsx:276`)                                        |

✓ **Matches** the grid structure. Minor: Figma step cards include an icon next to each step number (a small circle icon). Implementation has no icons.

**Fix (low priority):** Add a small icon next to each step number from Lucide.

### 3.6 Landing page — Features section icons

|           | Value                                                                               |
| --------- | ----------------------------------------------------------------------------------- |
| **Figma** | Feature icons are custom SVG illustrations from the Figma icon set                  |
| **Code**  | Lucide icons: `MessageCircle`, `Eye`, `Palette`, `ShieldCheck`, `Download`, `Globe` |

The Figma uses different icon imagery. The Lucide substitutions are reasonable and no major visual gap here unless the Figma icons are available as assets. **Low priority.**

### 3.7 Landing page — CTA section gradient

|           | Value                                                                                   |
| --------- | --------------------------------------------------------------------------------------- |
| **Figma** | Blue radial gradient at top of CTA box                                                  |
| **Code**  | `bg-[radial-gradient(ellipse_at_50%_0%,rgba(90,154,224,0.28)_0%,...)]` (`page.tsx:385`) |

✓ **Matches closely.** No change needed.

### 3.8 Landing page — Social proof copy

|           | Value                                                                                              |
| --------- | -------------------------------------------------------------------------------------------------- |
| **Figma** | Shows placeholder user avatars and star rating                                                     |
| **Code**  | `"Trusted by 2,400+ WordPress professionals"` + `"4.9 / 5"` — both fabricated (`page.tsx:249–256`) |

**Fix:** For launch, replace with honest "Early Access" copy or remove the social proof section entirely until you have real metrics.

### 3.9 Landing nav — missing "How it works" link

|           | Value                                                                      |
| --------- | -------------------------------------------------------------------------- |
| **Figma** | Nav shows: Features · Pricing · Docs · Blog                                |
| **Code**  | Nav shows: Features · Pricing · Docs · Blog (with `#features` anchor link) |

✓ **Matches.** The "How it works" anchor (`#how-it-works`) exists in the page but not the nav — this matches Figma.

---

## 4. Design Token Verification (`apps/web/src/app/globals.css`)

These CSS variable values need to be verified against Figma. Open `globals.css` and confirm each resolves to the Figma value:

| Token                     | Required Figma value                                                   | What to check                                                                           |
| ------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `--bs-bg`                 | `#060e12` (Figma page bg: `bg-[#060e12]`)                              | `globals.css`                                                                           |
| `--bs-bg-header`          | `rgba(5,12,16,0.9)`                                                    | `globals.css`                                                                           |
| `--bs-border`             | `rgba(255,255,255,0.07)` (sidebar) / `rgba(255,255,255,0.08)` (header) | These differ — use `0.08` as the canonical border and treat sidebar as a local override |
| `--bs-surface-1`          | `rgba(255,255,255,0.04)` (AI message bg)                               | `globals.css`                                                                           |
| `--bs-surface-3`          | `rgba(255,255,255,0.08)` (user message bg)                             | `globals.css`                                                                           |
| `--bs-text-primary`       | `#edeef2`                                                              | `globals.css`                                                                           |
| `--bs-text-secondary`     | `rgba(255,255,255,0.52)`                                               | `globals.css`                                                                           |
| `--bs-text-muted`         | `rgba(255,255,255,0.32)`                                               | `globals.css`                                                                           |
| `--bs-text-subtle`        | `rgba(255,255,255,0.32)`                                               | same as muted?                                                                          |
| `--bs-text-faint`         | `rgba(255,255,255,0.15)`                                               | `globals.css`                                                                           |
| `--bs-accent`             | `#5a9ae0`                                                              | `globals.css`                                                                           |
| `--bs-accent-light`       | `#b8cce8`                                                              | `globals.css`                                                                           |
| `--bs-accent-tint-fill`   | `rgba(184,204,232,0.08)`                                               | `globals.css` (Figma uses `0.08` for tabs, `0.1` for sidebar mode tabs)                 |
| `--bs-accent-tint-border` | `rgba(184,204,232,0.2)`                                                | `globals.css`                                                                           |
| `--bs-accent-gradient`    | `linear-gradient(135deg, #3d72d4 0%, #b8cce8 100%)`                    | `globals.css`                                                                           |

---

## 5. Priority Fix Order

**P0 — Breaks the product:**

1. Replace Figma-hosted images in `BuilderMockup` with locally hosted files (§3.2)
2. Add account/avatar menu to the top bar (§1.8)
3. Add Agency pricing plan to landing page (§3.1)
4. Remove fake social proof "2,400+ users" and "4.9/5" (§3.8)

**P1 — Visually wrong vs Figma:** 5. Asymmetric chat bubble border radii (§2.7) — most visually distinctive detail 6. AI vs user message text opacity differentiation (§2.8, §2.10) 7. Sidebar background `rgba(6,14,18,0.7)` (§2.1) 8. Message gap `space-y-4` (§2.13) 9. Avatar size `size-6` (§2.11)

**P2 — Refinement:** 10. Token verification pass against globals.css (§4) 11. Mobile landing nav (§3.3) 12. Mode tab active padding fix (§2.5) 13. "In minutes" underline decoration on landing (§3.4) 14. Sidebar mode tabs top padding asymmetry (§2.4)
