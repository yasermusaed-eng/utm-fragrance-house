import { INITIAL_BOTTLE_STOCK_BY_SIZE, doesStatusReserveStock } from '../config/pricing';

export const ORDERS_UPDATED_EVENT = 'utm-orders-updated';

const PRIMARY_STORAGE_KEY = 'nuza_fragrance_orders';
const LEGACY_STORAGE_KEY = 'utm_fragrance_orders';
const BACKUP_STORAGE_KEY = 'nuza_orders_vault_backup';
const STOCK_STORAGE_KEY = 'nuza_lab_initial_stock';
const LEGACY_STOCK_STORAGE_KEY = 'utm_lab_initial_stock';

interface LiteOrderItem {
  type?: string;
  size?: string;
  quantity?: number;
  actualMl?: number | null;
}

interface LiteOrderRecord {
  status?: string;
  totalBottles?: number;
  items?: LiteOrderItem[];
}

export interface LiteStockBySize {
  '30ml': { total: number; taken: number; left: number };
  '50ml': { total: number; taken: number; left: number };
}

/** Lightweight read-only sold bottle counter used on initial load. */
export function getClaimedLocalBottlesCount(): number {
  try {
    const raw =
      localStorage.getItem(PRIMARY_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_STORAGE_KEY) ||
      localStorage.getItem(BACKUP_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return 0;

    let total = 0;
    for (const order of parsed as LiteOrderRecord[]) {
      if (!order || typeof order !== 'object' || !doesStatusReserveStock(order.status)) continue;
      total += order.totalBottles ?? 1;
    }
    return total;
  } catch {
    return 0;
  }
}

/** Lightweight local per-size bottle count (never leaks custom blend pool to UI). */
export function getLocalStockBySizeSnapshot(): LiteStockBySize {
  let total30: number = INITIAL_BOTTLE_STOCK_BY_SIZE['30ml'];
  let total50: number = INITIAL_BOTTLE_STOCK_BY_SIZE['50ml'];
  try {
    const rawStock =
      localStorage.getItem(STOCK_STORAGE_KEY) || localStorage.getItem(LEGACY_STOCK_STORAGE_KEY);
    if (rawStock) {
      const parsedStock = JSON.parse(rawStock);
      if (parsedStock && typeof parsedStock === 'object') {
        if (typeof parsedStock.initialBottles30ml === 'number') {
          total30 = Math.max(0, Math.round(parsedStock.initialBottles30ml));
        }
        if (typeof parsedStock.initialBottles50ml === 'number') {
          total50 = Math.max(0, Math.round(parsedStock.initialBottles50ml));
        }
      }
    }
  } catch {
    // fallback to defaults
  }

  let taken30 = 0;
  let taken50 = 0;
  try {
    const raw =
      localStorage.getItem(PRIMARY_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_STORAGE_KEY) ||
      localStorage.getItem(BACKUP_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const order of parsed as LiteOrderRecord[]) {
          if (!order || typeof order !== 'object' || !doesStatusReserveStock(order.status)) {
            continue;
          }
          for (const item of order.items || []) {
            const qty = Math.max(0, Math.round(item.quantity || 0));
            if (item.type === 'custom') {
              if (typeof item.actualMl === 'number' && item.actualMl > 30) {
                taken50 += qty;
              } else {
                taken30 += qty;
              }
            } else if (item.size === '30ml') {
              taken30 += qty;
            } else {
              taken50 += qty;
            }
          }
        }
      }
    }
  } catch {
    // ignore
  }

  return {
    '30ml': { total: total30, taken: taken30, left: Math.max(0, total30 - taken30) },
    '50ml': { total: total50, taken: taken50, left: Math.max(0, total50 - taken50) },
  };
}
