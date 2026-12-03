---
name: nuza-pricing-costs
description: >-
  Single source of truth for NUZA Fragrance House pricing, product tier names,
  unit costs, profit calculations, and free delivery areas. Make sure to use
  this skill for any change involving prices, product names, costs, profit, or
  delivery—even when working on catalog cards, checkout, receipts, WhatsApp
  messages, or founder dashboards without explicitly mentioning this skill.
---

# NUZA Pricing, Costs & Delivery

This document is the **single source of truth** for NUZA Fragrance House selling prices, tier names, unit costing, and free delivery zones.

## 1. Product Tier Names

| Oil Concentration | Official Product Name |
| :--- | :--- |
| `30%` oil | **Nuza Signature** |
| `50%` oil | **Nuza Intense** |

*(Custom Budget Blend items follow `custom-blend-rules`: customer-chosen RM budget only, keeping `oilPercent` and `volume` as `null`.)*

## 2. Official Selling Prices (RM)

| Perfume | Signature 30ml | Signature 50ml | Intense 30ml | Intense 50ml |
| :--- | ---: | ---: | ---: | ---: |
| Dior Sauvage | 49 | 69 | 59 | 79 |
| YSL Y | 49 | 69 | 59 | 79 |
| Versace Eros | 49 | 69 | 59 | 79 |
| JPG Le Male | 49 | 69 | 59 | 79 |
| Surrati Ehsas Al Arabia | 49 | 69 | 59 | 79 |
| Creed Aventus | 55 | 79 | 65 | 89 |
| Creed Silver Mountain Water | 59 | 85 | 69 | 99 |
| LV Ombre Nomade | 59 | 85 | 69 | 99 |
| MFK Baccarat Rouge 540 | 59 | 85 | 69 | 99 |
| Surrati Black Oud | 59 | 85 | 69 | 99 |
| Azzaro The Most Wanted | 59 | 85 | 69 | 99 |

## 3. Unit Cost Components & Profit Formula (RM)

- **Fragrance oil:** `RM 0.2523` per `ml` of oil
- **Perfume alcohol:** `RM 0.0183` per `ml` of alcohol
- **Bottle set:** `RM 4.35` per bottle
- **Perfume bag:** `RM 0.8815` per bottle

```text
Unit cost = ml * oil% * 0.2523 + ml * (1 - oil%) * 0.0183 + 4.35 + 0.8815
Gross profit per unit = Selling Price (RM) - Unit cost (RM)
```

*(Where `oil%` is expressed as a decimal ratio: `0.30` for 30%, `0.50` for 50%.)*

### Exact Verification Test Values

| Variant | Calculation (`ml`, `oil%`) | Expected Unit Cost (RM) |
| :--- | :--- | ---: |
| Nuza Signature 30ml | `30ml`, `30%` (`0.30`) | `7.8865` |
| Nuza Signature 50ml | `50ml`, `30%` (`0.30`) | `9.6565` |
| Nuza Intense 30ml | `30ml`, `50%` (`0.50`) | `9.2905` |
| Nuza Intense 50ml | `50ml`, `50%` (`0.50`) | `11.9965` |

## 4. Free Delivery Areas

- **Melawis Apartments**
- **Desa Skudai**

### Bottle Spray Counts
- `30ml` = `230 sprays`
- `50ml` = `380 sprays`

## 5. Single-Source-of-Truth & Implementation Rules

1. **Centralized Config Only:** Store prices, tier names, unit-cost constants, and free delivery areas in **one** single config file (`src/config/pricing.ts` or the consolidated existing pricing config file such as `src/config/fragranceConfig.ts`). Every other file (UI cards, modals, cart, checkout, receipts, founder analytics/profit views, and WhatsApp formatters) must import from that single module—never duplicate or hardcode prices or surcharge offsets in components or JSON duplicates.
2. **Never Invent Prices or Zones:** Never invent prices, surcharges, unit costs, shipping fees, discounts, or extra delivery areas. Always derive from this skill or ask the user before changing any figure.

## 6. Assumptions (Owner May Change Later)

- **Remainder volume is alcohol:** non-oil bottle volume is `ml * (1 - oil%)`.
- **One bag per bottle:** each bottle sold consumes `1` bottle set (`RM 4.35`) and `1` perfume bag (`RM 0.8815`).
