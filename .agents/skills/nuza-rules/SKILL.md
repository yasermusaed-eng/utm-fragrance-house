---
name: nuza-rules
description: Mandatory design, UX, icon, copy, and business-logic rules for every change to the NUZA Fragrance House (nuzafh.com) website. Use whenever creating, editing, or reviewing UI, components, styling, icons, copy, or flows on this site.
---

# NUZA Fragrance House — Site Rules

Follow every rule below for **every** change to this website:

1. **Mobile-first & minimal friction**
   - Design mobile-first.
   - Use the fewest possible steps and taps for any user action.

2. **Max 3 options at once**
   - Show at most **3 options** at once in any selector, tier, or choice group.
   - Clearly highlight **one** option as the best pick.

3. **Icons: Phosphor only, single weight**
   - Use `@phosphor-icons/react` exclusively for all icons.
   - Use **one consistent weight** everywhere across the site.

4. **Depth, containers & calm hover motion**
   - **Allowed surfaces:** subtle gradients in burgundy tones (within the brand maroon palette) paired with thin gold accents, card/box containers with a **`1px` border**, and a **small radius scale with max `10px`** (except circular emblem/logo avatars).
   - **Calm hover & touch feedback:**
     - `150–220ms`, `ease-out` timing.
     - Animate **`transform` and `opacity` only** (max **`2–4px` lift** or **`1.02` scale**), plus border/accent brightening.
     - Wrap hover rules inside `@media (hover: hover)`, provide a matching **`:active` press state** for touch, and disable movement under `prefers-reduced-motion`.
   - **Overlay shadow exception:** soft elevation shadows are permitted **only on overlays** (such as the menu drawer, modals, and mobile order sheet) for visual separation.
   - **Banned:** glows, glassmorphism (`backdrop-filter`), gradient text, purple/blue gradients, large radii (`> 10px` on cards/boxes/controls), bounce/elastic motion, heavy shadows, animating `blur`/`shadow`/`filter`, and any animation or transition over `300ms`.

5. **Zero placeholder or leftover text**
   - Never leave placeholder text, `TODO`s, or review-note text anywhere—including hidden elements, `alt` text, and code comments.

6. **Never invent facts**
   - Never invent prices, claims, reviews, or product facts.
   - If any detail is missing or unclear, **ask the user**.

7. **Preserve brand & core logic**
   - Keep the existing brand colors, logo, and existing order/payment logic intact.

8. **Skill conflict priority**
   - If skills conflict, apply them in this exact priority order (highest first):
     1. `nuza-rules`
     2. `custom-blend-rules`
     3. `apple-design`
     4. `design-taste-frontend`
     5. `impeccable`
     6. `frontend-design`
