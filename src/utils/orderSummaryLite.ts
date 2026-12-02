export const ORDERS_UPDATED_EVENT = 'utm-orders-updated';

const PRIMARY_STORAGE_KEY = 'nuza_fragrance_orders';
const LEGACY_STORAGE_KEY = 'utm_fragrance_orders';
const BACKUP_STORAGE_KEY = 'nuza_orders_vault_backup';

interface LiteOrderRecord {
  status?: string;
  totalBottles?: number;
}

/** Lightweight read-only sold bottle counter used by DropCountdown on initial load. */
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
      if (!order || typeof order !== 'object' || order.status === 'Ghosted') continue;
      total += order.totalBottles ?? 1;
    }
    return total;
  } catch {
    return 0;
  }
}
