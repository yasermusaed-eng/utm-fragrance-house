import type { BottleSize, FragranceFamily } from '../data/fragrances';

export type CartItemType = 'standard' | 'custom';

export interface StandardCartItem {
  id: string;
  type: 'standard';
  productId: string;
  slug: string;
  name: string;
  house: string;
  family: FragranceFamily;
  image: string;
  size: BottleSize;
  tierName?: string;
  oilPercent: number;
  unitPrice: number;
  quantity: number;
}

export interface CustomCartItem {
  id: string;
  type: 'custom';
  productId: string;
  perfumeName: string;
  /** Exact display string: "Custom Budget Blend: [Perfume] | RM [budget]" */
  name: string;
  budget: number;
  unitPrice: number;
  notes?: string;
  quantity: number;
  /** Internal-only manual compounding fields — never rendered to customers */
  oilPercent: null;
  volume: null;
}

export type CartLineItem = StandardCartItem | CustomCartItem;

export interface CartToastState {
  id: number;
  message: string;
  subtext?: string;
}

export function formatCustomBlendTitle(perfumeName: string, budget: number): string {
  return `Custom Budget Blend: ${perfumeName} | RM ${Math.round(budget)}`;
}
