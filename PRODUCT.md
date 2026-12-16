# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary audience:** Students and staff at Universiti Teknologi Malaysia (UTM), Skudai / Johor Bahru, browsing mainly on mobile between lectures and hostel life.
- **Core job:** Pick an affordable, long-lasting designer or niche-inspired perfume (fixed bottle or budget-based Custom Blend), verify oil strength and pickup details, and reserve an order with minimal taps.

## Product Purpose

Storefront and reservation application for **NUZA Fragrance House** (`Drop 01 · Founders Edition`, capped at `100` numbered bottles: `50 × 30ml` and `50 × 50ml`). Lets buyers explore verified catalog fragrances (`30ml` and `50ml`, `Nuza Signature` at `30%` oil or `Nuza Intense` at `50%` oil), configure a custom budget blend in whole RM amounts (minimum `RM 10`), and complete campus pickup or delivery reservation with a printable receipt and WhatsApp summary.

## Positioning

Modern Campus Craft: freshly hand-compounded European and Arabian-inspired fragrance oils at high concentration (`30%` and `50%`), paired with transparent `RM` pricing, zero-fee UTM campus pickup, and trustworthy, factual communication with zero filler or hype.

## Operating Context

- **Primary purchasing environment:** Mobile-first web sessions on campus, plus desktop browsing.
- **Fulfillment:** Zero-fee UTM campus pickup across three hubs (`Arked Meranti`, `PSZ Library`, `Melawis Apartment`), free delivery to `Melawis Apartments` & `Desa Skudai`, and `RM 3` flat-rate delivery to all `UTM Hostels`, coordinated via founder WhatsApp (`+601140097486`).
- **Checkout & Operations:** Local order persistence, promo code validation, numbered bottle tracking, printable receipt view, WhatsApp order message generation, and founder PIN dashboard.

## Capabilities and Constraints

- **Fewest steps & taps:** Mobile-first flows optimized to minimize friction from selection to order confirmation.
- **Max 3 options rule:** Never show more than `3` options at once in any selector, tier, or choice group; highlight one clearly as the recommended best pick.
- **Strict Custom Budget Blend separation (`custom-blend-rules`):** Custom items (`type === "custom"`) format strictly as `Custom Budget Blend: [Perfume] | RM [budget]` with `oilPercent: null` and `volume: null`. Never compute, expose, or hint at oil `%`, `ml` volume, or bottle size on custom orders anywhere in UI, storage, URLs, logs, receipts, or WhatsApp messages.
- **Preserved order & payment logic:** Keep existing cart, pricing, local order tracker, receipt, and WhatsApp integration intact.
- **Truthfulness & clean codebase:** Never invent prices, reviews, testimonials, ratings, or product claims; ask the user when details are missing. Never leave placeholder, `TODO`, or review-note text anywhere (including alt text and comments).
- **Skill conflict priority:** `nuza-rules` -> `custom-blend-rules` -> `apple-design` -> `design-taste-frontend` -> `impeccable` -> `frontend-design`.

## Brand Commitments

- **Brand Identity:** NUZA Fragrance House (`Drop 01`), preserving existing deep maroon/burgundy (`#0e0205`, `#160408`, `#1d050c`, `#240710`, `#4A0E18`) and champagne gold (`#D4AF37`, `#F6E3B4`, `#FFF1D0`, `#A4771F`, `#996E14`) palette plus the NUZA crest/logo (`/logo-*.webp`, `/logo-*.avif`).
- **Voice & Tone:** Confident & Direct—plain, factual compounding details, clear `RM [amount]` pricing, one obvious best pick per decision, no startup slang, no playful hype, no filler marketing copy.

## Evidence on Hand

- Catalog SKUs, notes, and pricing in `src/data/products.json` and `src/config/fragranceConfig.ts`.
- Product imagery (`public/assets/perfumes/`), hero showcase (`public/images/nuza-banner*.webp|avif`), and logo emblem (`public/logo-*.webp|avif`).
- Longevity statement verified by owner: strong all-day hold and projection that naturally adjusts in humid or rainy weather (no fabricated customer reviews or numeric guarantees).

## Product Principles

1. **Direct mobile utility:** Lead every workflow to completion in the fewest possible taps.
2. **Guided simplicity:** Present at most three choices at once with a single clear recommendation.
3. **Facts over hype:** State verified oil concentration, batch limits, pickup options, and RM prices plainly.
4. **Formulation privacy:** Keep internal Custom Budget Blend ratios completely separate from standard catalog SKUs.
5. **Restrained craft:** Let crisp typography, flat tonal hierarchy, and immediate tactile response carry brand trust.

## Accessibility & Inclusion

- Minimum `44px × 44px` touch targets on mobile interactive controls.
- High-contrast text (`#FFFFFF`, `#E2D4C6`, `#F6E3B4`) on deep maroon surfaces.
- Full support for `prefers-reduced-motion: reduce`, semantic landmarks, keyboard navigation, and accessible dialogs.
