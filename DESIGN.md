---
name: NUZA Fragrance House
description: Restrained maroon-and-gold Modern Campus Craft design system blending flat nuza-rules restraint with Apple-style fluid ergonomics.
colors:
  maroon-base: "#0e0205"
  maroon-deep: "#160408"
  maroon-surface: "#1d050c"
  maroon-card: "#240710"
  maroon-royal: "#4A0E18"
  gold-highlight: "#FFF1D0"
  gold-light: "#F6E3B4"
  gold-primary: "#D4AF37"
  gold-dark: "#A4771F"
  gold-deep: "#996E14"
  text-primary: "#FFFFFF"
  text-body: "#f5ede4"
  text-secondary: "#E2D4C6"
  text-muted: "#B8A79A"
typography:
  display:
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif'
    fontSize: "clamp(2.125rem, 4.5vw + 0.9rem, 4.35rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  headline:
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif'
    fontSize: "clamp(1.75rem, 2.8vw + 0.7rem, 3rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif'
    fontSize: "clamp(1.25rem, 1.4vw + 0.6rem, 1.625rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.012em"
  body:
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "-0.003em"
  label:
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif'
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.14em"
rounded:
  sm: "8px"
  md: "12px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "32px"
  xl: "48px"
  2xl: "64px"
  3xl: "80px"
  4xl: "96px"
components:
  button-primary:
    backgroundColor: "{colors.gold-primary}"
    textColor: "{colors.maroon-base}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.gold-light}"
    textColor: "{colors.maroon-base}"
  button-outline:
    backgroundColor: "{colors.maroon-surface}"
    textColor: "{colors.gold-light}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "12px 20px"
  card-surface:
    backgroundColor: "{colors.maroon-surface}"
    textColor: "{colors.text-body}"
    rounded: "{rounded.md}"
    padding: "24px"
  input-field:
    backgroundColor: "{colors.maroon-deep}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  chip-selected:
    backgroundColor: "{colors.gold-primary}"
    textColor: "{colors.maroon-base}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
---

# Design System: NUZA Fragrance House

## Overview

**Creative North Star: "Modern Campus Craft"**

NUZA Fragrance House pairs its deep burgundy-and-gold fragrance identity with disciplined, trustworthy mobile-first craft for UTM students and staff. Every interface favors direct utility over ornament: plain factual copy, transparent RM pricing, crisp Apple optical system typography, at most three choices shown per decision with one obvious best pick, and the fewest possible taps to reserve a bottle.

When rules across skills intersect, apply this strict resolution hierarchy: `nuza-rules` -> `custom-blend-rules` -> `apple-design` -> `design-taste-frontend` -> `impeccable` -> `frontend-design`. Accordingly, legacy glassmorphism, glowing halos, decorative drop shadows, pill radii, and gradient-clipped text are superseded by flat tonal separation, solid high-contrast text, and small corners.

**Key Characteristics:**
- Mobile-first workflows engineered for minimal steps and thumb-friendly `44px+` controls.
- Flat, restrained maroon surfaces (`#0e0205` to `#240710`) framed by crisp gold hairlines—zero glows, zero decorative shadows, zero frosted glass blur.
- Guided decision architecture: maximum `3` visible choices per selector with one clear recommended pick.
- Uniform single-weight **Phosphor Icons** (`@phosphor-icons/react`) across the entire site.
- Apple fluid-interface discipline: instant pointer-down feedback, velocity-consistent spring/opacity transitions, optical type sizing with tabular lining figures, and graceful reduced-motion fallbacks.

## Colors

The palette preserves the brand's burgundy canvas and metallic champagne gold while eliminating neon glows and translucent frosted layers.

### Primary
- **Champagne Gold** (`#D4AF37`): Primary CTA backgrounds, active selection fills, recommended badges, and key numeric highlights.
- **Warm Pale Gold** (`#F6E3B4`): Hover highlights, secondary gold labels, active focus rings, and key pricing readouts.
- **Ivory Specular Gold** (`#FFF1D0`) & **Burnished Gold** (`#A4771F` / `#996E14`): Pressed/secondary gold borders and subtle accent range within flat fills.

### Secondary
- **Royal Maroon** (`#4A0E18`): Deep heritage brand tint used cleanly on structural header accents or rich maroon fills without blur blurs.

### Neutral
- **Obsidian Burgundy Base** (`#0e0205`): Global page canvas (`<body>`) and primary contrast anchor (`#140306` text on gold buttons).
- **Deep Maroon** (`#160408`) & **Surface Maroon** (`#1d050c`): Elevated flat card backgrounds and form containers using tonal contrast rather than shadow depth.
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

## Elevation & Depth

Surface hierarchy relies strictly on **flat tonal layering and crisp hairline borders** rather than shadows, neon glows, or frosted glassmorphism:

- **Zero Glows & Zero Decorative Shadows:** Eliminate multi-stop drop shadows, ambient outer gold glows, and `box-shadow` bloom effects (`shadow-2xl`, `0 0 24px rgba(...)`).
- **Zero Glassmorphism:** Eliminate `backdrop-filter: blur(...)` chrome and translucent stacked sheets (`nuza-rules` takes precedence over `apple-design` translucency). Use opaque, rich dark maroon planes (`#160408` -> `#1d050c` -> `#240710`) separated by `1px solid rgba(212, 175, 55, 0.25–0.45)` borders.
- **Fluid Motion (`apple-design`):**
  - Respond immediately on pointer-down (`:active` scale `0.975`, `90ms–100ms ease-out`).
  - Keep transitions interruptible, symmetric on enter/exit, and restricted cleanly to `transform` and `opacity`.
  - Under `@media (prefers-reduced-motion: reduce)`, disable slides/transforms and switch cleanly to brief `200ms` opacity cross-fades.

## Shapes

Use a tight **small border-radius scale** across the interface (`nuza-rules`):
- **`8px` (`--radius-sm`):** Primary/secondary buttons, selector chips, badges, inputs, and inline step triggers.
- **`12px` (`--radius-md`):** Product cards, container boxes, drawers, and dialogs.
- Avoid pill/capsule containers (`rounded-full`) on action buttons and avoid oversized `24px` (`rounded-3xl`) containers outside circular avatar emblems (such as the circular brand logo crest).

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
- **Corner Style:** Small radius (`12px`), `24px` (`p-6`) internal padding, opaque `#1d050c` or `#240710` background, subtle `1px solid rgba(212, 175, 55, 0.28)` border, zero ambient shadows or radial glow overlays.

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
- **Do** stick to the small radius scale (`8px` controls/inputs, `12px` cards/modals), opaque dark maroon tonal planes, and preserved brand colors (`#0e0205`, `#4A0E18`, `#D4AF37`, `#F6E3B4`) and logo.
- **Do** apply Apple UI ergonomics: pointer-down responsiveness, interruptible compositor-only motion (`transform`/`opacity`), optical SF Pro system type sizing with `lining-nums tabular-nums`, and `@media (prefers-reduced-motion: reduce)` fallbacks.
- **Do** enforce `custom-blend-rules` (`Custom Budget Blend: [Perfume] | RM [budget]`, `oilPercent: null`, `volume: null`).

### Don't:
- **Don't** add glows, ambient radial blurs, decorative `box-shadow` drops, gradient text (`gold-gradient-text`), or `backdrop-filter` glassmorphism.
- **Don't** invent prices, customer reviews, fake scarcity metrics, or compounding claims—ask the user if any fact is unconfirmed.
- **Don't** leave placeholder text, `TODO`s, or review notes in JSX, strings, `alt` attributes, or comments.
- **Don't** alter existing cart, localStorage, promo code, receipt, or WhatsApp order/payment logic.
- **Don't** expose oil percentage or bottle volume (`ml`) anywhere for `Custom Budget Blend` items.
