import productsData from './products.json';
import {
  INTENSE_OIL_PERCENT,
  MIN_SIGNATURE_30_PRICE,
  MIN_SIGNATURE_50_PRICE,
  MAX_SIGNATURE_30_PRICE,
  MAX_SIGNATURE_50_PRICE,
  SIGNATURE_OIL_PERCENT,
  SPRAYS_PER_SIZE,
  getCatalogPrice,
  type BottleSize,
  type ValidConcentration,
} from '../config/pricing';

export type FragranceFamily = 'Fresh' | 'Woody' | 'Sweet' | 'Oriental' | 'Oud';
export type { BottleSize };

export interface ScentNotes {
  top: string[];
  heart: string[];
  base: string[];
}

export interface ProductMetadata {
  id: string;
  slug: string;
  name: string;
  house: string;
  family: FragranceFamily;
  image: string;
  images?: string[];
  shortDescription: string;
  subtitle: string;
  badge?: string;
  featured?: boolean;
  notes: ScentNotes;
  projection: string;
  longevity: string;
  recommendedFor: string;
  inStock?: boolean;
}

export interface Product extends ProductMetadata {
  oilPercent: number;
  price30: number;
  price50: number;
  intense30: number;
  intense50: number;
}

export type Fragrance = Product;

export const PRODUCTS: Product[] = (productsData as ProductMetadata[]).map((item) => ({
  ...item,
  featured: Boolean(item.featured),
  oilPercent: SIGNATURE_OIL_PERCENT,
  price30: getCatalogPrice(item.id, '30ml', SIGNATURE_OIL_PERCENT),
  price50: getCatalogPrice(item.id, '50ml', SIGNATURE_OIL_PERCENT),
  intense30: getCatalogPrice(item.id, '30ml', INTENSE_OIL_PERCENT),
  intense50: getCatalogPrice(item.id, '50ml', INTENSE_OIL_PERCENT),
}));
const PRODUCT_BY_ID = new Map<string, Product>(PRODUCTS.map((p) => [p.id, p]));

export interface SizeOption {
  size: BottleSize;
  ml: number;
  label: string;
  badge?: string;
  description: string;
  sprayEstimate: string;
}

export const SIZE_OPTIONS: SizeOption[] = [
  {
    size: '30ml',
    ml: 30,
    label: 'Pocket Edition',
    description: 'Compact 30ml bottle built for pockets and daily carry.',
    sprayEstimate: `${SPRAYS_PER_SIZE['30ml']} sprays`
  },
  {
    size: '50ml',
    ml: 50,
    label: 'Popular Bottle',
    badge: 'Best Pick',
    description: 'Full 50ml bottle for regular daily wear.',
    sprayEstimate: `${SPRAYS_PER_SIZE['50ml']} sprays`
  }
];

export function getProductById(id: string): Product | undefined {
  return PRODUCT_BY_ID.get(id);
}

export function getProductPrice(
  product: Product,
  size: BottleSize,
  concentration: ValidConcentration = SIGNATURE_OIL_PERCENT
): number {
  return getCatalogPrice(product.id, size, concentration);
}

const MIN_PRICE_BY_SIZE: Record<BottleSize, number> = {
  '30ml': MIN_SIGNATURE_30_PRICE,
  '50ml': MIN_SIGNATURE_50_PRICE,
};

const MAX_PRICE_BY_SIZE: Record<BottleSize, number> = {
  '30ml': MAX_SIGNATURE_30_PRICE,
  '50ml': MAX_SIGNATURE_50_PRICE,
};

export function getMinPriceForSize(size: BottleSize): number {
  return MIN_PRICE_BY_SIZE[size];
}

export function getMaxPriceForSize(size: BottleSize): number {
  return MAX_PRICE_BY_SIZE[size];
}

export const MIN_BOTTLE_PRICE = MIN_SIGNATURE_30_PRICE;

export interface PriceTierGroupSummary {
  price30: number;
  price50: number;
  intense30: number;
  intense50: number;
  count: number;
  productNames: string[];
}

const PRICE_TIERS_SUMMARY: PriceTierGroupSummary[] = (() => {
  const groups = new Map<string, PriceTierGroupSummary>();
  for (const p of PRODUCTS) {
    const key = `${p.price30}-${p.price50}-${p.intense30}-${p.intense50}`;
    const existing = groups.get(key);
    if (existing) {
      existing.count += 1;
      existing.productNames.push(p.name);
    } else {
      groups.set(key, {
        price30: p.price30,
        price50: p.price50,
        intense30: p.intense30,
        intense50: p.intense50,
        count: 1,
        productNames: [p.name],
      });
    }
  }
  return Array.from(groups.values()).sort((a, b) => a.price30 - b.price30);
})();

export function getPriceTiersSummary(): PriceTierGroupSummary[] {
  return PRICE_TIERS_SUMMARY;
}

export interface PickupStation {
  id: string;
  name: string;
  location: string;
  hours: string;
  detail: string;
  desc: string;
}

export const PICKUP_STATIONS: PickupStation[] = [
  {
    id: 'meranti',
    name: 'Arked Meranti Hub',
    location: 'Arked Meranti Outdoor Cafe Tables, UTM Skudai',
    hours: "Aligned with you via WhatsApp",
    detail: 'Outdoor cafe tables · Date & time aligned via WhatsApp',
    desc: 'Outdoor tables beside student dining at Arked Meranti.'
  },
  {
    id: 'psz',
    name: 'PSZ Library Foyer',
    location: 'Perpustakaan Sultanah Zanariah (PSZ) Main Entrance Foyer',
    hours: "Aligned with you via WhatsApp",
    detail: 'Main entrance foyer · Date & time aligned via WhatsApp',
    desc: 'Main entrance foyer inside PSZ Library.'
  },
  {
    id: 'melawis',
    name: 'Melawis, Desa Skudai & Melana Apartments',
    location: 'Melawis Apartments, Desa Skudai & Melana Apartments, Taman Universiti',
    hours: "Aligned with you via WhatsApp",
    detail: 'Melawis, Desa Skudai & Melana Apartments · Date & time aligned via WhatsApp',
    desc: 'Taman Universiti pickup & doorstep collection hub near UTM campus.'
  }
];
