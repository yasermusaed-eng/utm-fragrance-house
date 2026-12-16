---
name: NUZA Fragrance House
description: Light editorial luxury storefront design system pairing Cream (#FAF6EF) & White (#FFFFFF) grounds with Royal Burgundy (#4A0E18), Deep Obsidian (#180306), and Champagne Gold (#D4AF37) hairlines, sharp 0px edges, 8px spacing grid, Cormorant Garamond + Plus Jakarta Sans typography, and calm 180-220ms motion.
colors:
  white: "#FFFFFF"
  cream: "#FAF6EF"
  tile: "#F1EBE1"
  burgundy: "#4A0E18"
  obsidian: "#180306"
  gold: "#D4AF37"
  muted: "#6B5B5E"
  line: "#E6DED2"
typography:
  display:
    fontFamily: '"Cormorant Garamond", Georgia, serif'
    fontSize: "clamp(2.25rem, 3.05vw + 1.51rem, 4.25rem)"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.02em"
  h1:
    fontFamily: '"Cormorant Garamond", Georgia, serif'
    fontSize: "clamp(2rem, 1.9vw + 1.54rem, 3.25rem)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.015em"
  h2:
    fontFamily: '"Cormorant Garamond", Georgia, serif'
    fontSize: "clamp(1.625rem, 1.33vw + 1.3rem, 2.5rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.01em"
  h3:
    fontFamily: '"Cormorant Garamond", Georgia, serif'
    fontSize: "clamp(1.25rem, 0.57vw + 1.11rem, 1.625rem)"
    fontWeight: 600
    lineHeight: 1.24
    letterSpacing: "-0.005em"
  body:
    fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
    fontSize: "clamp(1rem, 0.19vw + 0.954rem, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.6
    maxWidth: "65ch"
  small:
    fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
    fontSize: "clamp(0.875rem, 0.095vw + 0.852rem, 0.9375rem)"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
    fontSize: "clamp(0.75rem, 0.095vw + 0.727rem, 0.8125rem)"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.14em"
rounded:
  none: "0px"
  circle: "9999px"
shadows:
  none: "none"
  overlay: "0 12px 32px rgba(24, 3, 6, 0.12)"
spacing:
  space-1: "8px"
  space-2: "16px"
  space-3: "24px"
  space-4: "32px"
  space-6: "48px"
  space-7: "56px"
  space-8: "64px"
  space-12: "96px"
components:
  button-primary:
    backgroundColor: "{colors.obsidian}"
    hoverBackgroundColor: "{colors.burgundy}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
  button-secondary:
    backgroundColor: "transparent"
    hoverBackgroundColor: "{colors.obsidian}"
    borderColor: "{colors.obsidian}"
    textColor: "{colors.obsidian}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
  card-surface:
    backgroundColor: "{colors.white}"
    borderColor: "{colors.line}"
    textColor: "{colors.obsidian}"
    rounded: "{rounded.none}"
    padding: "24px"
  input-field:
    backgroundColor: "{colors.white}"
    borderColor: "{colors.line}"
    textColor: "{colors.obsidian}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "12px 16px"
  badge-tag:
    backgroundColor: "{colors.white}"
    borderColor: "{colors.line}"
    textColor: "{colors.obsidian}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
---

# Design System: NUZA Fragrance House

## Overview

**Creative North Star: "Modern Campus Craft"**

NUZA Fragrance House pairs its deep burgundy-and-gold fragrance identity with disciplined, trustworthy mobile-first craft for UTM students and staff. Every interface favors direct utility over ornament: plain factual copy, transparent RM pricing, crisp Apple optical system typography, at most three choices shown per decision with one obvious best pick, and the fewest possible taps to reserve a bottle.

When rules across skills intersect, apply this strict resolution hierarchy: `nuza-rules` -> `custom-blend-rules` -> `apple-design` -> `design-taste-frontend` -> `impeccable` -> `frontend-design` (with `nuza-pricing-costs` as the single source of truth for prices, tier names, costs, profit, and free delivery areas). Subtle burgundy-toned surface gradients, structured `1px` borders (`<= 10px` radius), calm pointer-hover feedback, and soft overlay shadows replace flat uniformity while keeping glows, glassmorphism, gradient text, purple/blue gradients, large radii, bounce/elastic motion, heavy shadows, and slow transitions strictly out.

**Key Characteristics:**
- Mobile-first workflows engineered for minimal steps and thumb-friendly `44px+` controls.
- Rich burgundy surface gradients (`#0e0205` to `#240710` / `#4A0E18`) with structured `1px` borders, thin gold accents (`#D4AF37` / `#F6E3B4`), and radius capped at `10px`.
- Soft shadows permitted **only on overlays** (menu drawer, order sheet, modals); zero glows, zero frosted glass blur, zero heavy shadows.
- Guided decision architecture: maximum `3` visible choices per selector with one clear recommended pick.
- Uniform single-weight **Phosphor Icons** (`@phosphor-icons/react`) across the entire site.
- Calm interactive motion: `150–220ms ease-out` transitions on `transform` and `opacity` only (`2–4px` lift or `<= 1.02` scale + border/accent brightening) inside `@media (hover: hover)`, paired with a tactile `:active` touch detent and disabled under `prefers-reduced-motion`.

## Colors

The palette preserves the brand's burgundy canvas and metallic champagne gold while eliminating neon glows and translucent frosted layers.

### Primary
- **Champagne Gold** (`#D4AF37`): Primary CTA backgrounds, active selection fills, recommended badges, and key numeric highlights.
- **Warm Pale Gold** (`#F6E3B4`): Hover highlights, secondary gold labels, active focus rings, and key pricing readouts.
- **Ivory Specular Gold** (`#FFF1D0`) & **Burnished Gold** (`#A4771F` / `#996E14`): Pressed/secondary gold borders and subtle `1px` accent highlights on burgundy surfaces.

### Secondary
- **Royal Maroon** (`#4A0E18`): Deep heritage brand tint used in subtle burgundy tonal gradients and structural accents without backdrop blur.

### Neutral
- **Obsidian Burgundy Base** (`#0e0205`): Global page canvas (`<body>`) and primary contrast anchor (`#140306` text on gold buttons).
- **Deep Maroon** (`#160408`) & **Surface Maroon** (`#1d050c`): Card and form base tones blended into subtle burgundy surface gradients with `1px` borders rather than heavy shadows.
- **Elevated Maroon Card** (`#240710`): Active panels, header controls, and interactive option boxes.
- **High-Contrast Neutrals** (`#FFFFFF`, `#f5ede4`, `#E2D4C6`, `#B8A79A`): Crisp headings, readable descriptions (`#E2D4C6`), and muted metadata (`#B8A79A`) calibrated for WCAG AA readability on dark maroon.

### Named Rules
**The Restrained Gold Rule.** Reserve solid gold (`#D4AF37`) exclusively for primary actions and the single recommended option in a selector (`<= 10%` of viewport area) so the recommended path always stands out cleanly.

## Typography

**Display Font:** `-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif`
**Body Font:** `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif`

**Character:** Apple platform system fonts provide native optical sizing (`font-optical-sizing: auto`), balanced proportions at both hero and badge scale, and instant rendering with zero webfont blocking or layout shift.

### Hierarchy
- **Display** (`700`, `clamp(2.125rem, 4.5vw + 0.9rem, 4.35rem)`, line-height `1.05`, tracking `-0.025em`): Hero value proposition; solid white (`#FFFFFF`) or solid champagne gold (`#D4AF37` / `#F6E3B4`) only.
- **Headline** (`700`, `clamp(1.75rem, 2.8vw + 0.7rem, 3rem)`, line-height `1.1`, tracking `-0.02em`): Section titles.
- **Title** (`700`, `clamp(1.25rem, 1.4vw + 0.6rem, 1.625rem)`, line-height `1.2`, tracking `-0.012em`): Card titles, modal headings, and checkout headers.
- **Body** (`400`, `1rem`, line-height `1.55`, tracking `-0.003em`): Product descriptions and instructions; keep prose concise (`54–65ch` max width).
- **Label** (`700`, `0.75rem`, line-height `1.2`, tracking `0.14em`, uppercase): Category markers, selector headers, and concise badges.

### Named Rules
- **The No-Gradient-Text Rule.** Render every headline and price in solid `#FFFFFF`, `#F6E3B4`, or `#D4AF37`. Remove `.gold-gradient-text` (`background-clip: text`) across all headings.
- **The Tabular RM Rule.** Enforce `font-variant-numeric: lining-nums tabular-nums` (`"lnum" 1, "tnum" 1`) globally so `RM 49`, `30%`, `50%`, and bottle serials never jitter during state toggles.

## Layout

Built strictly mobile-first (`390px` baseline grid) scaling gracefully up to a `max-w-6xl` (`1152px`) desktop container with `16px` mobile / `24px` tablet / `32px` desktop horizontal gutters on an `8pt` vertical spacing rhythm (`24px`, `32px`, `48px`, `64px`).

- **Tap Efficiency:** Keep critical purchase actions (select variant, add to cart, proceed to pickup) within minimal viewport scrolling and minimum taps.
- **3-Option Ceiling:** Limit filter pills, size selectors, concentration toggles, budget chips, and pickup hubs to **at most 3 visible choices** per decision block at one time, marking one option clearly as the best pick.

## Elevation, Depth & Motion

Surface hierarchy relies on **subtle burgundy tonal gradients, structured `1px` borders, calm hover lift, and soft shadows restricted to overlays**:

- **Allowed Surfaces:** Subtle gradients in burgundy tones (`#0e0205` → `#1d050c` → `#240710` / `#4A0E18`) with thin gold accents (`#D4AF37`, `#F6E3B4`) and `1px solid rgba(212, 175, 55, 0.25–0.45)` borders.
- **Soft Overlay Shadows Only:** Soft elevation shadows are allowed strictly on floating overlays (such as the menu drawer, modals, and mobile order sheet) to separate them from underlying page content. Inline cards, tiles, and sections must not use heavy or ambient shadows.
- **Hover Feedback (`@media (hover: hover)`):**
  - Duration & easing: **`150–220ms` `ease-out`** (never exceed **`300ms`**).
  - Properties: animate **`transform` and `opacity` only** (max **`2–4px` lift** or **`1.02` scale**), paired with **`1px` border / gold accent brightening**.
  - Strictly scoped inside `@media (hover: hover)` so touch taps never trigger stuck hover states.
- **Touch `:active` State:** Provide a matching `:active` press state (`90–100ms ease-out`, subtle press-down detent) on interactive controls and cards.
- **Reduced Motion:** Disable transform lifts, scales, and hover motion cleanly under `@media (prefers-reduced-motion: reduce)`.
- **Strictly Banned:** Glows, `backdrop-filter` glassmorphism, gradient text (`background-clip: text`), purple/blue gradients, large radii (`> 10px` outside circular emblem logos), bounce/elastic easing, heavy shadows, animating `blur`/`shadow`/`filter`, and any animation or transition over `300ms`.

## Shapes

Use a tight **small border-radius scale capped at `10px`** (`nuza-rules`):
- **`8px` (`--radius-sm`):** Primary/secondary buttons, selector chips, badges, inputs, and inline step triggers.
- **`10px` (`--radius-md`):** Product cards, container boxes, drawers, and dialogs (**hard cap: max `10px`**).
- Avoid pill/capsule containers (`rounded-full`) and avoid radii over `10px` outside circular brand crest avatars.

## Components

### Icons
- Use **`@phosphor-icons/react` exclusively** across every UI surface, drawer, card, modal, and navigation control—using **one single consistent icon weight** throughout (do not mix Lucide icons or multiple Phosphor weights).

### Buttons
- **Shape:** Small radius (`8px`), `min-height: 44px`, crisp horizontal padding (`12px 24px`).
- **Primary:** Solid `#D4AF37` fill with `#140306` dark bold label and `1px` gold border; brightens cleanly to `#F6E3B4` on hover with tactile `:active` scale detent.
- **Secondary / Option:** Solid `#1d050c` fill, `#E2D4C6` or `#F6E3B4` text, `1px solid rgba(212, 175, 55, 0.3)` border; highlighted best-pick option clearly marked with `#D4AF37` fill and recommended tag.

### Chips & Choice Selectors (Max 3 Options)
- Display at most `3` mutually exclusive or filter options in a row/grid; clearly badge one recommended default (e.g., `50ml` Daily Signature or Recommended pick).

### Cards / Containers
- **Corner Style:** `1px solid rgba(212, 175, 55, 0.28)` border, max **`10px`** radius, `24px` (`p-6`) internal padding, subtle burgundy gradient surface (`#1d050c` to `#240710` / `#4A0E18`), thin gold accent hairlines, and calm `@media (hover: hover)` feedback (`150–220ms ease-out`, `2–4px` lift or `<= 1.02` scale + border/accent brightening) with matching `:active` touch detent. Soft shadow allowed only on overlays (menu drawer, order sheet, dialogs).

### Inputs / Fields
- **Style:** `#160408` surface, `8px` radius, `min-height: 44px`, `1px solid rgba(212, 175, 55, 0.35)` border shifting cleanly to `#F6E3B4` on focus (`#f43f5e` border on inline validation error).

### Navigation
- Minimal header featuring the preserved NUZA Fragrance House crest (`/logo-*.webp|avif`), direct section links, live cart count badge, and single mobile drawer trigger. Zero gradient fades blocking scrolled text.

### Custom Budget Blend Builder
- Enforces `custom-blend-rules`: strictly displays `Custom Budget Blend: [Perfume] | RM [budget]`, caps preset quick-picks at `3` budget presets + custom input, and guarantees zero leakage of oil `%` or `ml` volume anywhere.

## Do's and Don'ts

### Do:
- **Do** design mobile-first (`390px` viewport first) with `>= 44px` tap targets and the fewest possible taps per checkout or blend flow.
- **Do** limit every selector/tier/group to **at most 3 choices at once**, with one highlighted as the best pick.
- **Do** use `@phosphor-icons/react` exclusively at **one single weight** across all components.
- **Do** use subtle burgundy tonal gradients, structured `1px` gold borders, radius max `10px` (`8px` buttons/inputs, `10px` cards/boxes/overlays), preserved brand colors (`#0e0205`, `#4A0E18`, `#D4AF37`, `#F6E3B4`), and the logo.
- **Do** keep hover feedback calm (`150–220ms ease-out`, `transform` and `opacity` only, `2–4px` lift or `<= 1.02` scale + border/accent brightening) inside `@media (hover: hover)`, pair with a matching `:active` touch state, and disable movement under `prefers-reduced-motion`.
- **Do** allow soft shadows strictly on overlays (menu drawer, order sheet, modals) and enforce `custom-blend-rules` + `nuza-pricing-costs`.

### Don't:
- **Don't** add glows, glassmorphism (`backdrop-filter`), gradient text (`gold-gradient-text`), purple/blue gradients, large radii (`> 10px` outside circular emblem logos), bounce/elastic motion, heavy shadows, `blur`/`shadow`/`filter` animations, or any animation over `300ms`.
- **Don't** invent prices, customer reviews, fake scarcity metrics, or compounding claims—ask the user if any fact is unconfirmed.
- **Don't** leave placeholder text, `TODO`s, or review notes in JSX, strings, `alt` attributes, or comments.
- **Don't** alter existing cart, localStorage, promo code, receipt, or WhatsApp order/payment logic.
- **Don't** expose oil percentage or bottle volume (`ml`) anywhere for `Custom Budget Blend` items.
