// Centralized Configuration Constants for NUZA Fragrance House

// Edit DROP_DATE to change the Drop 01 countdown target (ISO 8601 with MYT +08:00 timezone).
// When DROP_DATE is reached or in the past, the banner switches automatically to "Pre-orders open".
export const DROP_DATE = '2026-11-30T18:00:00+08:00';

// Edit DROP_CLAIMED_BOTTLES to set the baseline claimed count for the "X / 70 bottles claimed" bar.
export const DROP_CLAIMED_BOTTLES = 18;

// Oil Concentration options: Standard 30% or High-Concentration 50% Extrait (pays extra)
export const OIL_CONCENTRATION = 30 as const;
export const OIL_CONCENTRATION_HIGH = 50 as const;
export const OIL_CONCENTRATION_OPTIONS = [30, 50] as const;
export const OIL_CONCENTRATION_LABEL = '30% & 50% Oil Concentration';
export const SAMPLE_SET_OIL_CONCENTRATION = OIL_CONCENTRATION;

export type ValidConcentration = (typeof OIL_CONCENTRATION_OPTIONS)[number];

// Extra fee for 50% High-Oil concentration upgrade (+RM 15 for 30ml, +RM 20 for 50ml)
export const EXTRA_50_OIL_SURCHARGE: Record<'30ml' | '50ml', number> = {
  '30ml': 15,
  '50ml': 20,
};

export function getProductPriceWithConcentration(
  basePrice: number,
  size: '30ml' | '50ml',
  concentration: ValidConcentration = OIL_CONCENTRATION
): number {
  if (concentration === OIL_CONCENTRATION_HIGH) {
    return basePrice + (EXTRA_50_OIL_SURCHARGE[size] || 15);
  }
  return basePrice;
}

// Drop schedule & allocation metadata (single source of truth for countdown & badges)
export const DROP_CONFIG = {
  dropNumber: 'Drop 01',
  editionLabel: 'Founders Edition',
  title: 'Drop 01 Official Release',
  maxBottles: 70,
  claimedBottles: DROP_CLAIMED_BOTTLES,
  targetIso: DROP_DATE,
  openStateLabel: 'Pre-orders open',
  liveSubtext: 'Fresh Hand-Compounded Orders Open · Zero-Fee Campus Pickup',
} as const;

export const DEFAULT_BOTTLE_SIZE: '30ml' | '50ml' = '50ml';
// Edit WHATSAPP_NUMBER with your founder WhatsApp number in international digits (without + sign)
export const WHATSAPP_NUMBER = '601140097486';
export const WHATSAPP_ORDER_PHONE = WHATSAPP_NUMBER;
export const SURVEY_DISCOUNT_PERCENT = 20;
export const NET_MARGIN_RATIO = 0.659;

// Standardized concentration display text
export function getConcentrationLabel(percent: number = OIL_CONCENTRATION): string {
  return `${clampConcentration(percent)}% Oil Concentration`;
}

// Clamp any concentration to 30 or 50
export function clampConcentration(val?: number): ValidConcentration {
  if (val && val >= 45) return 50;
  return 30;
}

// Discovery Sample Add-on Config
export const SAMPLE_SET_PRICE = 15; // In RM (student-conscious add-on price)
export const SAMPLE_SET_VIAL_COUNT = 3;
export const SAMPLE_SET_VIAL_SIZE_ML = 2;

export interface SampleSetSelection {
  enabled: boolean;
  fragranceIds: string[];
  price: number;
  concentration: ValidConcentration;
  vialSizeMl: number;
}

// Single standardized Currency Formatter: strictly "RM [amount]" with a space
export function formatRM(amount: number): string {
  return `RM ${Math.round(amount)}`;
}

// Custom Budget Blend bounds (whole RM amounts — adjust placeholders to live pricing limits)
export const MIN_BUDGET = 30;
export const MAX_BUDGET = 300;
export const CUSTOM_BUDGET_PRESETS = [30, 50, 70, 100] as const;
