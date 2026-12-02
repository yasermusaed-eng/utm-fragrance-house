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

4. **Restrained, flat visual surface**
   - Use a **small border-radius scale**.
   - **No glows**, **no decorative shadows**, **no gradient text**, and **no glassmorphism**.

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
