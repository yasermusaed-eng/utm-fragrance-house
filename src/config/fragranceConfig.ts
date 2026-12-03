// Centralized Configuration Constants for NUZA Fragrance House
import {
  INITIAL_BOTTLE_STOCK_BY_SIZE,
  INTENSE_OIL_PERCENT,
  LINEUP_TIERS_LABEL,
  LINEUP_TIERS_WITH_OIL,
  OIL_CONCENTRATION_OPTIONS,
  SIGNATURE_OIL_PERCENT,
  TIER_NAMES,
  clampConcentration,
  formatRM,
  formatRMDecimal,
  getCatalogPrice,
  getIntenseUpgradeDelta,
  getTierName,
  type BottleSize,
  type ValidConcentration,
} from './pricing';

export {
  INITIAL_BOTTLE_STOCK_BY_SIZE,
  INTENSE_OIL_PERCENT,
  LINEUP_TIERS_LABEL,
  LINEUP_TIERS_WITH_OIL,
  OIL_CONCENTRATION_OPTIONS,
  SIGNATURE_OIL_PERCENT,
  TIER_NAMES,
  clampConcentration,
  formatRM,
  formatRMDecimal,
  getCatalogPrice,
  getIntenseUpgradeDelta,
  getTierName,
  type ValidConcentration,
};

// No invented baseline claims — live counts are calculated strictly from real orders
export const DROP_CLAIMED_BOTTLES = 0;

// Concentration defaults re-exported from src/config/pricing.ts
export const OIL_CONCENTRATION = SIGNATURE_OIL_PERCENT;
export const OIL_CONCENTRATION_HIGH = INTENSE_OIL_PERCENT;
export const OIL_CONCENTRATION_LABEL = LINEUP_TIERS_LABEL;
export const SAMPLE_SET_OIL_CONCENTRATION = SIGNATURE_OIL_PERCENT;

export function getProductPriceWithConcentration(
  productId: string,
  size: BottleSize,
  concentration: ValidConcentration = SIGNATURE_OIL_PERCENT
): number {
  return getCatalogPrice(productId, size, concentration);
}

// Drop schedule & allocation metadata (single source of truth for badges & labels)
export const DROP_CONFIG = {
  dropNumber: 'Drop 01',
  editionLabel: 'Founders Edition',
  title: 'Drop 01 Official Release',
  maxBottles: INITIAL_BOTTLE_STOCK_BY_SIZE.totalBottles,
  openStateLabel: 'Pre-orders open',
  liveSubtext: 'Pre-Orders Open · RM 0 Campus Pickup',
} as const;

export const DEFAULT_BOTTLE_SIZE: BottleSize = '50ml';
// Edit WHATSAPP_NUMBER with your founder WhatsApp number in international digits (without + sign)
export const WHATSAPP_NUMBER = '601140097486';
export const WHATSAPP_ORDER_PHONE = WHATSAPP_NUMBER;
export const SURVEY_DISCOUNT_PERCENT = 20;

// Discovery Sample Add-on Config
export const SAMPLE_SET_PRICE = 10; // In RM (student-conscious add-on price)
export const SAMPLE_SET_VIAL_COUNT = 3;
export const SAMPLE_SET_VIAL_SIZE_ML = 2;

export interface SampleSetSelection {
  enabled: boolean;
  fragranceIds: string[];
  price: number;
  concentration: ValidConcentration;
  vialSizeMl: number;
}

// Custom Budget Blend bounds (whole RM amounts, minimum RM 10 with no upper limit; max 3 presets shown)
export const MIN_BUDGET = 10;
export const CUSTOM_BUDGET_PRESETS = [10, 50, 100] as const;
export const RECOMMENDED_CUSTOM_BUDGET = 50 as const;
