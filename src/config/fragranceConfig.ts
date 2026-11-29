// Centralized Configuration Constants for UTM Fragrance House

// Change 2: Oil Concentration limits (Strictly 20% to 30%)
export const MIN_OIL = 20;
export const MAX_OIL = 30;
export const DEFAULT_OIL: 20 | 25 | 30 = 20;
export const OIL_STEP = 5;

export type ValidConcentration = 20 | 25 | 30;

export interface ConcentrationTier {
  percent: ValidConcentration;
  shortLabel: string;
  fullLabel: string;
  name: string;
  tierCategory: 'EDP' | 'Extrait' | 'Elixir';
  longevity: string;
  radius: string;
  note: string;
}

export const CONCENTRATION_TIERS: ConcentrationTier[] = [
  {
    percent: 20,
    shortLabel: '20% Standard',
    fullLabel: '20% Standard EDP',
    name: 'Master Signature EDP',
    tierCategory: 'EDP',
    longevity: '6–8+ Hours',
    radius: '2.0 Meters',
    note: 'House standard benchmark for lecture halls and tropical humidity'
  },
  {
    percent: 25,
    shortLabel: '25% Extrait',
    fullLabel: '25% Extrait de Parfum',
    name: 'Extrait de Parfum',
    tierCategory: 'Extrait',
    longevity: '9–11 Hours',
    radius: '2.6 Meters',
    note: 'High-intensity rich sillage with concentrated base notes'
  },
  {
    percent: 30,
    shortLabel: '30% Elixir',
    fullLabel: '30% Pure Parfum Elixir',
    name: 'Pure Parfum Elixir',
    tierCategory: 'Elixir',
    longevity: '12+ Hours',
    radius: '3.5+ Meters',
    note: 'Maximum room-filling concentration with lowest alcohol evaporation'
  }
];

// Helper to get concentration label
export function getConcentrationLabel(percent: number): string {
  const tier = CONCENTRATION_TIERS.find(t => t.percent === percent);
  if (tier) return tier.fullLabel;
  if (percent >= 30) return '30% Pure Parfum Elixir';
  if (percent >= 25) return '25% Extrait de Parfum';
  return '20% Standard EDP';
}

// Clamp any concentration to valid [MIN_OIL, MAX_OIL] range
export function clampConcentration(val: number): ValidConcentration {
  if (val >= 30) return 30;
  if (val >= 25) return 25;
  return 20;
}

// Change 1: Discovery Sample Add-on Config
export const SAMPLE_SET_PRICE = 15; // In RM (student-conscious add-on price)
export const SAMPLE_SET_OIL_CONCENTRATION: ValidConcentration = 20;
export const SAMPLE_SET_VIAL_COUNT = 3;
export const SAMPLE_SET_VIAL_SIZE_ML = 2;

export interface SampleSetSelection {
  enabled: boolean;
  fragranceIds: string[]; // Exactly 3 distinct fragrance IDs when complete
  price: number;
  concentration: ValidConcentration;
  vialSizeMl: number;
}

// Change 3: Single standardized Currency Formatter
// Strictly "RM [amount]" with a space, never "[amount] RM"
export function formatRM(amount: number): string {
  return `RM ${Math.round(amount)}`;
}
