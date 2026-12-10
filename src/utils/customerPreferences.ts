import {
  OTHER_DELIVERY_AREA,
  normalizeDeliveryArea,
  type DeliveryAreaOption,
} from '../config/pricing';

const CUSTOMER_PREFS_STORAGE_KEY = 'nuza_customer_prefs_v1';

export type HubId = 'meranti' | 'psz' | 'melawis';

export interface SavedCustomerPrefs {
  name: string;
  phone: string;
  email: string;
  hubId: HubId;
  deliveryArea?: DeliveryAreaOption;
  collegeHostel?: string;
}

const VALID_HUBS = new Set<HubId>(['meranti', 'psz', 'melawis']);

export function getSavedCustomerPrefs(): SavedCustomerPrefs | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CUSTOMER_PREFS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedCustomerPrefs>;
    if (!parsed || typeof parsed !== 'object') return null;
    const name = typeof parsed.name === 'string' ? parsed.name : '';
    const phone = typeof parsed.phone === 'string' ? parsed.phone : '';
    const email = typeof parsed.email === 'string' ? parsed.email : '';
    const hubId: HubId = parsed.hubId && VALID_HUBS.has(parsed.hubId) ? parsed.hubId : 'meranti';
    const deliveryArea = normalizeDeliveryArea(parsed.deliveryArea);
    const collegeHostel = typeof parsed.collegeHostel === 'string' ? parsed.collegeHostel : '';
    if (!name && !phone && !email && hubId === 'meranti' && deliveryArea === OTHER_DELIVERY_AREA && !collegeHostel) {
      return null;
    }
    return { name, phone, email, hubId, deliveryArea, ...(collegeHostel ? { collegeHostel } : {}) };
  } catch {
    return null;
  }
}

export function saveCustomerPrefs(prefs: SavedCustomerPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CUSTOMER_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function clearSavedCustomerPrefs(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(CUSTOMER_PREFS_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}
