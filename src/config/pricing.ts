// Single Source of Truth for NUZA Fragrance House pricing, tier names,
// compounding unit costs, profit math, and free delivery areas (per nuza-pricing-costs).

export type BottleSize = '30ml' | '50ml';

export const SIGNATURE_OIL_PERCENT = 30 as const;
export const INTENSE_OIL_PERCENT = 50 as const;
export const OIL_CONCENTRATION_OPTIONS = [
  SIGNATURE_OIL_PERCENT,
  INTENSE_OIL_PERCENT,
] as const;

export type ValidConcentration = (typeof OIL_CONCENTRATION_OPTIONS)[number];

export const TIER_NAMES = {
  signature: 'Nuza Signature',
  intense: 'Nuza Intense',
} as const;

export function clampConcentration(val?: number | null): ValidConcentration {
  if (val && val >= 45) return INTENSE_OIL_PERCENT;
  return SIGNATURE_OIL_PERCENT;
}

export function getTierName(
  concentration: ValidConcentration = SIGNATURE_OIL_PERCENT
): string {
  return concentration === INTENSE_OIL_PERCENT
    ? TIER_NAMES.intense
    : TIER_NAMES.signature;
}

export const LINEUP_TIERS_LABEL = `${TIER_NAMES.signature} & ${TIER_NAMES.intense}`;
export const LINEUP_TIERS_WITH_OIL = `${TIER_NAMES.signature} (${SIGNATURE_OIL_PERCENT}% oil) & ${TIER_NAMES.intense} (${INTENSE_OIL_PERCENT}% oil)`;

export interface ProductPriceEntry {
  signature30: number;
  signature50: number;
  intense30: number;
  intense50: number;
}

/**
 * Authoritative selling prices (RM) for every debut catalog fragrance.
 * All UI cards, modals, cart hydration, order validation, receipts, and dashboards import from here.
 */
export const CATALOG_PRICES_RM = {
  'dior-sauvage': { signature30: 49, signature50: 69, intense30: 59, intense50: 79 },
  'ysl-y': { signature30: 49, signature50: 69, intense30: 59, intense50: 79 },
  'versace-eros': { signature30: 49, signature50: 69, intense30: 59, intense50: 79 },
  'jpg-le-male': { signature30: 49, signature50: 69, intense30: 59, intense50: 79 },
  'surrati-ehsas-al-arabia': {
    signature30: 49,
    signature50: 69,
    intense30: 59,
    intense50: 79,
  },
  'creed-aventus': { signature30: 55, signature50: 79, intense30: 65, intense50: 89 },
  'creed-silver-mountain-water': {
    signature30: 59,
    signature50: 85,
    intense30: 69,
    intense50: 99,
  },
  'lv-ombre-nomade': { signature30: 59, signature50: 85, intense30: 69, intense50: 99 },
  'mfk-baccarat-rouge-540': {
    signature30: 59,
    signature50: 85,
    intense30: 69,
    intense50: 99,
  },
  'surrati-black-oud': { signature30: 59, signature50: 85, intense30: 69, intense50: 99 },
  'azzaro-the-most-wanted': {
    signature30: 59,
    signature50: 85,
    intense30: 69,
    intense50: 99,
  },
} as const satisfies Record<string, ProductPriceEntry>;

export type CatalogProductId = keyof typeof CATALOG_PRICES_RM;

const PRICE_MAP: Record<string, ProductPriceEntry> = CATALOG_PRICES_RM;

export function formatRM(amount: number): string {
  return `RM ${Math.round(amount)}`;
}

export function formatRMDecimal(amount: number, decimals = 2): string {
  return `RM ${amount.toFixed(decimals)}`;
}

const ALL_ENTRIES = Object.values(CATALOG_PRICES_RM);

export const MIN_SIGNATURE_30_PRICE = Math.min(...ALL_ENTRIES.map((e) => e.signature30));
export const MAX_SIGNATURE_30_PRICE = Math.max(...ALL_ENTRIES.map((e) => e.signature30));
export const MIN_SIGNATURE_50_PRICE = Math.min(...ALL_ENTRIES.map((e) => e.signature50));
export const MAX_SIGNATURE_50_PRICE = Math.max(...ALL_ENTRIES.map((e) => e.signature50));
export const MIN_INTENSE_30_PRICE = Math.min(...ALL_ENTRIES.map((e) => e.intense30));
export const MAX_INTENSE_30_PRICE = Math.max(...ALL_ENTRIES.map((e) => e.intense30));
export const MIN_INTENSE_50_PRICE = Math.min(...ALL_ENTRIES.map((e) => e.intense50));
export const MAX_INTENSE_50_PRICE = Math.max(...ALL_ENTRIES.map((e) => e.intense50));

export const ACCEPTED_PAYMENT_METHODS = ['DuitNow QR'] as const;
export const PAYMENT_METHOD_LABEL = ACCEPTED_PAYMENT_METHODS[0];
export const VOUCHER_CODE_PLACEHOLDER = 'e.g. VIP20-XXXX';
export const SPRAYS_PER_SIZE: Record<BottleSize, number> = {
  '30ml': 230,
  '50ml': 380,
};

export function getCatalogPrice(
  productId: string,
  size: BottleSize,
  concentration: ValidConcentration = SIGNATURE_OIL_PERCENT
): number {
  const entry = PRICE_MAP[productId];
  if (!entry) {
    return size === '30ml'
      ? concentration === INTENSE_OIL_PERCENT
        ? MIN_INTENSE_30_PRICE
        : MIN_SIGNATURE_30_PRICE
      : concentration === INTENSE_OIL_PERCENT
        ? MIN_INTENSE_50_PRICE
        : MIN_SIGNATURE_50_PRICE;
  }

  if (concentration === INTENSE_OIL_PERCENT) {
    return size === '30ml' ? entry.intense30 : entry.intense50;
  }
  return size === '30ml' ? entry.signature30 : entry.signature50;
}

export function getIntenseUpgradeDelta(productId: string, size: BottleSize): number {
  return (
    getCatalogPrice(productId, size, INTENSE_OIL_PERCENT) -
    getCatalogPrice(productId, size, SIGNATURE_OIL_PERCENT)
  );
}

/**
 * Exact unit compounding & packaging cost rates (RM) from nuza-pricing-costs.
 * Assumptions (owner may update in Google Sheets Settings tab): remainder volume is alcohol; one perfume bag per bottle.
 */
export interface CostSettings {
  oilCostPerMl: number;
  alcoholCostPerMl: number;
  bottleSetCost: number;
  perfumeBagCost: number;
  extraCostPerOrder: number;
  bagMode: 'per_bottle' | 'per_order';
}

export const UNIT_COST_RATES_RM = {
  oilPerMl: 0.2523,
  alcoholPerMl: 0.0183,
  bottleSetPerBottle: 4.35,
  perfumeBagPerBottle: 0.8815,
} as const;

export const DEFAULT_COST_SETTINGS: CostSettings = {
  oilCostPerMl: UNIT_COST_RATES_RM.oilPerMl,
  alcoholCostPerMl: UNIT_COST_RATES_RM.alcoholPerMl,
  bottleSetCost: UNIT_COST_RATES_RM.bottleSetPerBottle,
  perfumeBagCost: UNIT_COST_RATES_RM.perfumeBagPerBottle,
  extraCostPerOrder: 0,
  bagMode: 'per_bottle',
};

/**
 * Full-precision unit cost formula from nuza-pricing-costs:
 * Unit cost = ml * oil% * oilPerMl + ml * (1 - oil%) * alcoholPerMl + bottleSet + perfumeBag
 * Never rounds intermediate outputs; format to 2 decimals only for display.
 */
export function calculateUnitCostRM(
  bottleMl: number,
  concentrationPercent: number,
  settings?: Partial<CostSettings>
): number {
  const oilPerMl = settings?.oilCostPerMl ?? UNIT_COST_RATES_RM.oilPerMl;
  const alcoholPerMl = settings?.alcoholCostPerMl ?? UNIT_COST_RATES_RM.alcoholPerMl;
  const bottleSet = settings?.bottleSetCost ?? UNIT_COST_RATES_RM.bottleSetPerBottle;
  const perfumeBag =
    settings?.bagMode === 'per_order'
      ? 0
      : (settings?.perfumeBagCost ?? UNIT_COST_RATES_RM.perfumeBagPerBottle);
  const oilFraction =
    concentrationPercent > 1 ? concentrationPercent / 100 : concentrationPercent;
  const alcoholFraction = 1 - oilFraction;
  return (
    bottleMl * oilFraction * oilPerMl +
    bottleMl * alcoholFraction * alcoholPerMl +
    bottleSet +
    perfumeBag
  );
}

/** Canonical workflow statuses (mirrored in Settings tab of Google Sheets). */
export const ORDER_STATUSES = [
  'Awaiting payment',
  'Paid',
  'Compounded',
  'Delivered',
  'Ghosted',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const HEADLINE_PROFIT_STATUSES: readonly OrderStatus[] = [
  'Paid',
  'Compounded',
  'Delivered',
] as const;

export const STOCK_RESERVING_STATUSES: readonly OrderStatus[] = [
  'Awaiting payment',
  'Paid',
  'Compounded',
  'Delivered',
] as const;

export function normalizeOrderStatus(raw?: string | null): OrderStatus {
  const cleaned = String(raw || '').trim();
  if (!cleaned) return 'Awaiting payment';
  const lower = cleaned.toLowerCase();
  if (
    lower === 'pending' ||
    lower === 'awaiting payment' ||
    lower === 'awaiting payment confirmation'
  ) {
    return 'Awaiting payment';
  }
  if (lower === 'paid') return 'Paid';
  if (lower === 'compounded') return 'Compounded';
  if (lower === 'collected' || lower === 'delivered') return 'Delivered';
  if (lower === 'ghosted') return 'Ghosted';
  return 'Awaiting payment';
}

export function isHeadlineProfitStatus(status?: string | null): boolean {
  const norm = normalizeOrderStatus(status);
  return norm === 'Paid' || norm === 'Compounded' || norm === 'Delivered';
}

export function doesStatusReserveStock(status?: string | null): boolean {
  return normalizeOrderStatus(status) !== 'Ghosted';
}

/** Drop 01 physical bottle inventory by size + silver atomizers. */
export const INITIAL_BOTTLE_STOCK_BY_SIZE = {
  '30ml': 50,
  '50ml': 50,
  totalBottles: 100,
  silverAtomizers: 100,
} as const;

/**
 * Delivery areas & fees (Single Source of Truth).
 * - Melawis Apartments & Desa Skudai: Free delivery (RM 0)
 * - UTM Hostels (all residential colleges): RM 3 per delivery
 * - "Other area" keeps existing campus pickup flow unchanged (RM 0)
 */
export const FREE_DELIVERY_AREAS = [
  'Melawis Apartments',
  'Desa Skudai',
] as const;

export type FreeDeliveryArea = (typeof FREE_DELIVERY_AREAS)[number];
export const UTM_HOSTELS_DELIVERY_AREA = 'UTM Hostels' as const;
export const UTM_HOSTELS_DELIVERY_FEE = 3 as const;
export const OTHER_DELIVERY_AREA = 'Other area' as const;

export type DeliveryAreaOption =
  | FreeDeliveryArea
  | typeof UTM_HOSTELS_DELIVERY_AREA
  | typeof OTHER_DELIVERY_AREA;

export const DELIVERY_SELECTABLE_AREAS: readonly (
  | FreeDeliveryArea
  | typeof UTM_HOSTELS_DELIVERY_AREA
)[] = [
  ...FREE_DELIVERY_AREAS,
  UTM_HOSTELS_DELIVERY_AREA,
] as const;

export const DELIVERY_AREA_OPTIONS: readonly DeliveryAreaOption[] = [
  ...FREE_DELIVERY_AREAS,
  UTM_HOSTELS_DELIVERY_AREA,
  OTHER_DELIVERY_AREA,
] as const;

export const UTM_HOSTEL_COLLEGES = [
  'Kolej Tun Fatimah (KTF)',
  'Kolej Tun Hussein Onn (KTHO)',
  'Kolej Tun Razak (KTR)',
  'Kolej Tun Dr. Ismail (KTDI)',
  'Kolej Tuanku Canselor (KTC)',
  'Kolej Rahman Putra (KRP)',
  "Kolej Dato' Onn Jaafar (KDOJ)",
  'Kolej Datin Seri Endon (KDSE)',
  'Kolej Perdana (KP)',
  'Kolej 9 (K9)',
  'Kolej 10 (K10)',
  "Scholar's Inn / UTM Residence",
] as const;

export const FREE_DELIVERY_BADGE_TEXT = 'Delivery: Free' as const;
export const HOSTEL_DELIVERY_BADGE_TEXT = `UTM Hostels Delivery (RM ${UTM_HOSTELS_DELIVERY_FEE})` as const;
export const FULFILLMENT_USP_PRIMARY =
  `RM 0 Campus Pickup · Free Delivery (Melawis & Desa Skudai) · RM ${UTM_HOSTELS_DELIVERY_FEE} UTM Hostels`;
export const FULFILLMENT_USP_SECONDARY =
  `${SIGNATURE_OIL_PERCENT}% Signature & ${INTENSE_OIL_PERCENT}% Intense Oils · ${PAYMENT_METHOD_LABEL} Cashless`;
export const FULFILLMENT_SUMMARY_SHORT =
  `RM 0 campus pickup · Free delivery (Melawis & Desa Skudai) · RM ${UTM_HOSTELS_DELIVERY_FEE} UTM Hostels`;
export const FULFILLMENT_CHECKOUT_HINT =
  `RM 0 campus pickup, free delivery to Melawis Apartments & Desa Skudai, or RM ${UTM_HOSTELS_DELIVERY_FEE} flat-rate delivery to all UTM Hostels.`;

export function isFreeDeliveryArea(area?: string | null): area is FreeDeliveryArea {
  return Boolean(
    area && (FREE_DELIVERY_AREAS as readonly string[]).includes(area)
  );
}

export function isUtmHostelDeliveryArea(
  area?: string | null
): area is typeof UTM_HOSTELS_DELIVERY_AREA {
  return area === UTM_HOSTELS_DELIVERY_AREA;
}

export function isDeliveryArea(
  area?: string | null
): area is FreeDeliveryArea | typeof UTM_HOSTELS_DELIVERY_AREA {
  return isFreeDeliveryArea(area) || isUtmHostelDeliveryArea(area);
}

export function getDeliveryFeeRM(area?: string | null): number {
  return isUtmHostelDeliveryArea(area) ? UTM_HOSTELS_DELIVERY_FEE : 0;
}

export function getDeliveryStatusLabel(area?: string | null): string {
  if (isFreeDeliveryArea(area)) return FREE_DELIVERY_BADGE_TEXT;
  if (isUtmHostelDeliveryArea(area)) return HOSTEL_DELIVERY_BADGE_TEXT;
  return 'Campus Pickup (RM 0)';
}

export function normalizeDeliveryArea(area?: string | null): DeliveryAreaOption {
  if (isFreeDeliveryArea(area)) return area;
  if (isUtmHostelDeliveryArea(area)) return UTM_HOSTELS_DELIVERY_AREA;
  return OTHER_DELIVERY_AREA;
}
