---
name: custom-blend-rules
description: >-
  Enforce strict separation and zero-leak rules for Custom Budget Blend orders
  versus standard 30% oil catalog products in UTM Fragrance House. Make sure to
  use this skill whenever creating, editing, or reviewing anything that touches
  Custom Budget Blend, cart items, checkout, receipts, WhatsApp order messages,
  order tracking, URL parameters, or product/pricing display—even if the user
  does not explicitly mention custom blend rules.
---

# Custom Blend Rules

Custom Budget Blend orders are priced by customer budget rather than fixed bottle
volumes or disclosed compounding ratios. Keep custom blend details strictly
separated from standard catalog products so internal formulation data never
leaks to the customer.

## Core Rules

1. **Zero-Leak Rule for Custom Budget Blend (`type === "custom"`)**
   Custom Budget Blend orders must **NEVER** display, calculate, estimate, or
   hint at oil percentage, `ml` volume, or bottle size anywhere:
   - UI components (cards, modals, drawers, tooltips, `alt` text, `aria-label`)
   - Cart lines and cart state serialization
   - Receipts and order summaries
   - WhatsApp messages and share links
   - URL query parameters
   - `console.log` / debug output
   - HTML/JSX comments rendered in markup

2. **Custom Cart Line Format**
   - `type` must be `"custom"`.
   - Display string must read:
     `Custom Budget Blend: [Perfume] | RM [budget]`

3. **Internal-Only Fields**
   - `oilPercent` and `volume` on custom items must stay `null`.
   - Never render, coerce, or fall back to a default number (e.g., `?? 30`) for
     `oilPercent` or `volume` on a custom line.

4. **Standard Products**
   - Standard catalog products (`type !== "custom"`) keep a fixed `30%` oil
     concentration and their catalog prices.
   - Always branch explicitly on `item.type === "custom"` (or `item.type === "standard"`)
     before rendering concentration, `ml`, or bottle size.

## Pre-Completion Verification

Before finishing **any** task that touches cart, checkout, receipt, or messages:

1. Search the modified and related files (`src/types/cart.ts`, `src/context/CartContext.tsx`,
   `src/components/CartDrawer.tsx`, `src/components/CheckoutModal.tsx`,
   `src/components/ReceiptView.tsx`, `src/components/CustomBlendSection.tsx`,
   `src/utils/orderTracker.ts`, `src/utils/whatsappReceipt.ts`) for any
   references to `oilPercent`, `% oil`, `volume`, `ml`, or `size` in code paths
   that handle `custom` items.
2. Confirm that every `custom` branch sets `oilPercent: null` and `volume: null`,
   omits size/ml/oil from strings and logs, and formats the line as
   `Custom Budget Blend: [Perfume] | RM [budget]`.
