---
name: uren-media-design
description: Architectural sci-fi monochrome visual identity AND transferable UI/UX navigation/micro-interaction patterns derived from https://www.urenmedia.com. Use this skill whenever designing monochrome obsidian experiences (Michroma + Manrope + monospace typography, zero-radius wireframe buttons, interactive particle/binary depth canvas) OR whenever elevating window transitions, spatial chapter rails, connected protocol tracks, hover light-sweeps, and tactile click feedback on any existing branded website (without changing that website's fonts, colors, or branding).
---

# UREN Media Design & Interactive UX Architecture

This skill distills both layers of `https://www.urenmedia.com`:
1. **The Visual Language** (strict obsidian monochrome for greenfield/agency concepts).
2. **The Interactive UX Architecture** (orchestrated window choreography, spatial chapter navigation, connected step tracks, and tactile click/hover feedback) — which elevates *any* website dramatically while **strictly respecting the host site's existing brand palette, typography, and simplicity**.

Read Section 4 carefully whenever applying UREN's UX craft to an existing branded e-commerce or product site.

---

## 1. UREN Visual Tokens (For Obsidian Monochrome Projects)

When building natively in the UREN aesthetic, create hierarchy purely through contrast, scale, `1px` architectural hairlines, and generous negative space rather than colorful gradients or heavy shadows:

```css
:root {
  --bg: #030303;       /* Deep void canvas */
  --surface: #070707;  /* Elevated frame surface */
  --ink: #f4f4f4;      /* Crisp primary typography */
  --mute: #8d8d8d;     /* Telemetry metadata & secondary captions */
  --line: #333333;     /* Structural 1px dividers & concentric gate rings */
  --border-mid: #555555;
  --border-hi: #ffffff;
}
```

- **Typography Triad**:
  - **Display (`--disp`)**: `'Michroma', 'Arial Black', Arial, sans-serif` (`weight: 400`, `clamp(21px, 3.6vw, 44px)`). Gives headlines and big numeric metrics (`10.4%`, `13.7%`) a wide, engineered stance.
  - **Body (`--body`)**: `'Manrope', system-ui, Arial, sans-serif` (`18px` base, `line-height: 1.65`). Clean, neutral readability.
  - **Telemetry / Code (`--mono`)**: `ui-monospace, Menlo, Consolas, monospace` (`11px–13px`, wide tracking `0.08em–0.18em`). Used for chapter indices (`DEPTH 00 / 09 ENTRY`), status readouts (`IDENTITY ONLINE`), code-as-art panels, and filter metadata.
- **Wireframe Controls**: Sharp `border-radius: 0px` rectangles on `rgba(0,0,0,0.4)` with `1px solid #555` (secondary) or `#fff` (primary CTA), inverting cleanly on hover (`background: #fff; color: #000`).

---

## 2. Core UI/UX Navigation & Motion Mechanics (The Real Secret)

What makes `urenmedia.com` feel unmistakably crafted isn't clutter—it is how **moving between views and clicking interactive elements** behaves consistently across five core patterns:

### A. Window & Lightbox Settle Transitions (`#portfolio` & `#pmod`)
Abruptly popping overlays onto the screen feels mechanical. Instead:
- **Camera-settle entrance**: Overlays settle subtly into focus (`from { opacity: 0; transform: scale(1.03); } to { opacity: 1; transform: none; }`) over a crisp `cubic-bezier(0.16, 1, 0.3, 1)` curve (`260ms–450ms` for snappy product modals; `600ms` for full-screen drawers).
- **Split Specimen Inspector (`.pbox`)**: Modal inspectors divide cleanly into two balanced panes (`visual showcase` on the left, `metadata + controls` on the right) separated by `1px` borders, keeping actions sticky/accessible without visual noise.
- **Direct sibling & next-step navigation**: Let users step cleanly between items inside a single open inspector (`Prev / Next`, filter tabs) or jump cleanly into the next task (`Back to collection`, `Proceed to Checkout`) without tedious close-reopen cycles.
- **Always animate exits too**: Never unmount a React modal before its exit transition finishes—keep dialog wrappers mounted smoothly or use paired `AnimatePresence` + controlled `open` state so closing feels as deliberate as opening.

### B. Spatial Chapter Gauge (`#gauge`) & Telemetry Readout (`#depth`)
Long landing pages feel disorienting without spatial orientation:
- Place a compact **right-edge vertical dot rail** on wide viewports (`xl+` desktop only so small screens stay unobstructed).
- Inactive nodes appear as small hollow outline circles (`1px` border). The **active viewport node** illuminates (`solid fill` + soft glow `box-shadow`) and displays a crisp compact label to its side; hovering any dot previews that section's title before clicking.
- Anchor top navbars or bottom subtle cues with active-section awareness (`IntersectionObserver`) so users always know where they are.

### C. Connected Protocol Step Track (`.pr`)
Instead of isolated disconnected boxes for multi-step flows (craft process, customizers, 3-tab checkouts):
- Span a continuous `1px` horizontal hairline track behind the step nodes.
- Render step markers along the rail: completed steps check cleanly, upcoming steps sit slightly subdued, and the **current active step** glows prominently (`box-shadow` halo) as attention moves forward.
- Wrap tab/step panel switches in fast directional `opacity + x/y slide` transitions (`200ms–240ms`) and auto-scroll the container smoothly to the top on step change.

### D. Tactile Click, Card Lift & Image Veil Sweeps
Every interactive click and hover should acknowledge intent immediately without slowing users down:
- **Restrained elevation**: Cards lift smoothly (`translateY(-4px)` over `0.3s cubic-bezier(0.16, 1, 0.3, 1)`) paired with border brightening and inner top highlight (`inset 0 1px 0`).
- **Media sheen / zoom settle**: Images subtly ease from `scale(1.0)` to `scale(1.03–1.04)` with a delicate light veil sweep on hover, making product photography feel tangible.
- **Detent press & inline confirmation**: Buttons respond immediately on press (`active:scale-[0.98]`), toggles smoothly animate value transitions, and "Add / Save" buttons show crisp inline confirmation (`Added ✓`) paired with cart badge pulse so users don't wonder whether a click registered.
- **Bottom scroll hairline (`#hint`)**: A slender vertical hairline pulse (`1px` stroke animating downward) invites initial scrolling on the hero, fading away cleanly once the user scrolls past the fold.

### E. Atmospheric Background Depth (`#fx` & Respecting Motion Preferences)
- Any particle, ember, or starfield layer stays subtle, low-opacity, and strictly `pointer-events: none` behind content so contrast (`>= 4.5:1`) and tap speed never degrade.
- Respect `@media (prefers-reduced-motion: reduce)` everywhere: pause canvas motion and disable parallax/transforms cleanly.

---

## 3. Adapting to an Existing Branded Storefront (Strict Non-Overengineering Rules)

When the user asks to apply this quality jump to an existing storefront (for example, a warm luxury perfume store, café, or SaaS checkout):

1. **Preserve 100% of host branding**: NEVER overwrite the host site's color tokens, font families, logo geometry, copy voice, or pricing structure with `#030303` black-and-white or `Michroma` unless explicitly asked to rebrand. Translate UREN's **gold/burgundy/brand accent hairlines, glows, dots, and sweeps** directly from the host's palette.
2. **Never obstruct purchasing**: A customer visiting a store wants to inspect items, pick variants, add to cart, and check out fast. Never replace native smooth scrolling with scroll-hijacked `1600vh` 3D viewport locks or tilt-rotating containers that make buttons harder to tap.
3. **Earn every pixel**: Keep `44px × 44px` minimum tap targets, instant zero-lag toggles, accessible focus rings (`:focus-visible`), and clean mobile responsiveness where right-edge rails gracefully hide below `1280px`.
4. **Verify end-to-end**: Build (`tsc` + bundler), lint cleanly, and verify desktop + mobile viewports, modal open/close transitions, and primary user clicks in headless Chromium before finishing.
