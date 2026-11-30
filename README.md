# 🌹 UTM Fragrance House — Official Brand Website

The official digital storefront for **UTM Fragrance House** (Universiti Teknologi Malaysia, Skudai, Johor Bahru).

Built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS v4**.

---

## ✨ Features

- **Luxury Dark Aesthetic:** Deep obsidian (`#0e0205`) & royal burgundy (`#4A0E18`) surfaces with champagne gold (`#D4AF37`) accents, Playfair Display headings, and Montserrat UI typography.
- **Single Source of Truth Catalog (`src/data/products.json`):** 11 debut scents across 5 olfactive families (**Fresh**, **Woody**, **Sweet**, **Oriental**, **Oud**) with dynamic per-scent 30ml / 50ml pricing and `/assets/perfumes/<slug>.webp` product imagery (falling back cleanly to an inline gold atomizer silhouette placeholder if any `.webp` is not yet uploaded).
- **Drop 01 Allocation Tracking:** Live Drop 01 Founders Batch status capped at 70 numbered bottles (`#01/70` to `#70/70`).
- **30% Oil Concentration Standard:** Every 30ml and 50ml flacon is formulated at **30% Oil Concentration** with crimped gold atomizers and an interactive volumetric compounding simulator.
- **2 Engineered Bottle Sizes:** Dynamic pricing by tier for **30ml** (RM 49–59) and **50ml** (RM 69–85), plus an optional 3 x 2 ml Discovery Sample Set add-on (RM 15).
- **WhatsApp Order Builder:** Multi-product, multi-size cart with draft persistence, one-time campus survey voucher validation, and direct WhatsApp order dispatch (`+60 11-4009 7486`).
- **Campus Fulfillment Hubs:** Arked Meranti Hub, PSZ Library Foyer, and Taman Universiti with **RM 0** pickup fee.

---

## 🚀 Quick Start (Local Development)

```bash
cd utm-fragrance-house
npm install
npm run dev
```

Visit `http://localhost:5173` in your browser.

---

## 📦 Production Build & Lint

```bash
npm run build
npm run lint
npm run preview
```

---

## 🖼️ Product Images Directory

Drop 11 square `.webp` product images into `public/assets/perfumes/`:

- `dior-sauvage.webp`
- `ysl-y.webp`
- `versace-eros.webp`
- `jpg-le-male.webp`
- `surrati-ehsas-al-arabia.webp`
- `creed-aventus.webp`
- `creed-silver-mountain-water.webp`
- `lv-ombre-nomade.webp`
- `mfk-baccarat-rouge-540.webp`
- `surrati-black-oud.webp`
- `azzaro-the-most-wanted.webp`
