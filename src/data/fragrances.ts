import productsData from './products.json';

export type FragranceFamily = 'Fresh' | 'Woody' | 'Sweet' | 'Oriental' | 'Oud';
export type BottleSize = '30ml' | '50ml';

export interface ScentNotes {
  top: string[];
  heart: string[];
  base: string[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  house: string;
  family: FragranceFamily;
  oilPercent: number;
  price30: number;
  price50: number;
  image: string;
  shortDescription: string;
  descriptionNeedsReview?: boolean;
  subtitle: string;
  badge?: string;
  notes: ScentNotes;
  projection: string;
  longevity: string;
  recommendedFor: string;
  colorGradient: string;
  inStock?: boolean;
}

export type Fragrance = Product;

export const PRODUCTS: Product[] = productsData as Product[];
export const FRAGRANCES: Product[] = PRODUCTS;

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
    description: 'Perfect for backpacks, gym lockers & on-the-go reapplication.',
    sprayEstimate: '~360 ultra-fine sprays (2 months daily)'
  },
  {
    size: '50ml',
    ml: 50,
    label: 'Daily Signature',
    badge: 'Most Popular',
    description: 'Core hero bottle. Provides 3–4 months of daily luxury wear.',
    sprayEstimate: '~600 ultra-fine sprays (4 months daily)'
  }
];

export const BOTTLE_SIZES: BottleSize[] = SIZE_OPTIONS.map(s => s.size);

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find(p => p.id === id);
}

export function getProductPrice(product: Product, size: BottleSize): number {
  return size === '30ml' ? product.price30 : product.price50;
}

export function getMinPriceForSize(size: BottleSize): number {
  return Math.min(...PRODUCTS.map(p => getProductPrice(p, size)));
}

export function getMaxPriceForSize(size: BottleSize): number {
  return Math.max(...PRODUCTS.map(p => getProductPrice(p, size)));
}

export const MIN_BOTTLE_PRICE = getMinPriceForSize('30ml');

export function getPriceTiersSummary(): Array<{
  price30: number;
  price50: number;
  count: number;
  productNames: string[];
}> {
  const groups = new Map<string, { price30: number; price50: number; count: number; productNames: string[] }>();
  for (const p of PRODUCTS) {
    const key = `${p.price30}-${p.price50}`;
    const existing = groups.get(key);
    if (existing) {
      existing.count += 1;
      existing.productNames.push(p.name);
    } else {
      groups.set(key, { price30: p.price30, price50: p.price50, count: 1, productNames: [p.name] });
    }
  }
  return Array.from(groups.values()).sort((a, b) => a.price30 - b.price30);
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
    desc: 'Central campus pickup station right beside main student dining.'
  },
  {
    id: 'psz',
    name: 'PSZ Library Foyer',
    location: 'Perpustakaan Sultanah Zanariah (PSZ) Main Entrance Foyer',
    hours: "Aligned with you via WhatsApp",
    detail: 'Main entrance foyer · Date & time aligned via WhatsApp',
    desc: 'Cool air-conditioned pickup spot right at the main library entrance.'
  },
  {
    id: 'melawis',
    name: 'Melawis Hub',
    location: 'Melawis Residential Area, UTM Skudai',
    hours: "Aligned with you via WhatsApp",
    detail: 'Melawis · Date & time aligned via WhatsApp',
    desc: 'Convenient on-campus pickup point for Melawis residents.'
  },
  {
    id: 'tmn-u',
    name: 'Taman U Hub',
    location: 'Taman Universiti, Skudai',
    hours: "Aligned with you via WhatsApp",
    detail: 'Taman U · Date & time aligned via WhatsApp',
    desc: 'Dedicated pickup location for off-campus Taman Universiti residents.'
  }
];
