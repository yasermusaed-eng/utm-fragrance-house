const CUSTOMER_PREFS_STORAGE_KEY = 'nuza_customer_prefs_v1';

export type HubId = 'meranti' | 'psz' | 'melawis';

export interface SavedCustomerPrefs {
  name: string;
  phone: string;
  email: string;
  hubId: HubId;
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
    if (!name && !phone && !email && hubId === 'meranti') return null;
    return { name, phone, email, hubId };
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
