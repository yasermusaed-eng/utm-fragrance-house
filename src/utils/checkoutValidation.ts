export interface PhoneValidationResult {
  isValid: boolean;
  normalized: string;
  formatted: string;
  error: string;
}

const DIRECTIONAL_MARKS = /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
const PHONE_SEPARATORS = /[\s\u00A0().\-\u2010-\u2015\u2212]/g;

/**
 * Validates and normalizes Malaysian mobile numbers to +60 format.
 * Strips directional formatting marks and handles +60, 0060, 60, and local 01X prefixes.
 */
export function validateMalaysianPhone(rawInput: string): PhoneValidationResult {
  const trimmed = rawInput.replace(DIRECTIONAL_MARKS, '').trim();
  if (!trimmed) {
    return {
      isValid: false,
      normalized: '',
      formatted: '',
      error: 'Please enter a Malaysian mobile number (e.g. +6012-345 6789).',
    };
  }

  if (trimmed.length > 32) {
    return {
      isValid: false,
      normalized: '',
      formatted: '',
      error: 'Phone number is too long. Enter 10–11 digits starting with 01 or +60.',
    };
  }

  const compact = trimmed.replace(PHONE_SEPARATORS, '');
  const normalizedCompact = /^1\d{8,9}$/.test(compact) ? `+60${compact}` : compact;
  const match = normalizedCompact.match(/^(?:(?:\+?60|0060|0))(1\d{8,9})$/);
  if (!match) {
    return {
      isValid: false,
      normalized: '',
      formatted: '',
      error: 'Enter a valid Malaysian +60 mobile number (e.g. +6012-345 6789 or 011-12345678).',
    };
  }

  const subscriber = match[1];
  const normalized = `+60${subscriber}`;
  const formatted = `+60 ${subscriber.slice(0, 2)}-${subscriber.slice(2)}`;

  return {
    isValid: true,
    normalized,
    formatted,
    error: '',
  };
}

export function validateOptionalEmail(rawEmail: string): { isValid: boolean; error: string } {
  const trimmed = rawEmail.replace(DIRECTIONAL_MARKS, '').trim();
  if (!trimmed) {
    return { isValid: true, error: '' };
  }
  if (trimmed.length > 254) {
    return {
      isValid: false,
      error: 'Email address exceeds maximum length (254 characters).',
    };
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmed)) {
    return {
      isValid: false,
      error: 'Please enter a valid email address or leave this field blank.',
    };
  }
  return { isValid: true, error: '' };
}

export interface CapacityCheckItem {
  type: 'standard' | 'custom';
  size?: '30ml' | '50ml';
  quantity: number;
}

export interface CapacityStockBySize {
  '30ml': { left: number };
  '50ml': { left: number };
}

/**
 * Shared stock capacity validator for Desktop Checkout and Mobile Quick Order.
 * Zero-leak guarantee (custom-blend-rules): when any Custom Budget Blend item is in the cart,
 * capacity messages NEVER mention "30ml", "ml", bottle size, or oil concentration.
 */
export function getCartCapacityError(
  checkItems: readonly CapacityCheckItem[],
  stockBySize: CapacityStockBySize
): string | undefined {
  if (checkItems.length === 0) {
    return 'Your cart is empty.';
  }

  const needStandard30 = checkItems.reduce(
    (sum, item) => sum + (item.type === 'standard' && item.size === '30ml' ? item.quantity : 0),
    0
  );
  const needCustom = checkItems.reduce(
    (sum, item) => sum + (item.type === 'custom' ? item.quantity : 0),
    0
  );
  const need30Slot = needStandard30 + needCustom;
  const need50 = checkItems.reduce(
    (sum, item) => sum + (item.type === 'standard' && item.size === '50ml' ? item.quantity : 0),
    0
  );

  if (need30Slot > stockBySize['30ml'].left) {
    if (needCustom > 0) {
      if (stockBySize['30ml'].left === 0) {
        return needStandard30 > 0
          ? 'Some items in your selection are currently unavailable for Drop 01.'
          : 'Custom Budget Blend is currently unavailable for Drop 01.';
      }
      return needStandard30 > 0
        ? `Only ${stockBySize['30ml'].left} bottle(s) remaining across your current selection for Drop 01.`
        : `Only ${stockBySize['30ml'].left} Custom Budget Blend slot(s) remaining for Drop 01.`;
    }

    return stockBySize['30ml'].left === 0
      ? '30ml bottles are sold out for Drop 01.'
      : `Only ${stockBySize['30ml'].left} bottle(s) of 30ml left.`;
  }

  if (need50 > stockBySize['50ml'].left) {
    return stockBySize['50ml'].left === 0
      ? '50ml bottles are sold out for Drop 01.'
      : `Only ${stockBySize['50ml'].left} bottle(s) of 50ml left.`;
  }

  return undefined;
}

/** Ensures server-side rejection copy cannot leak ml/bottle size/oil% when custom items are in cart. */
export function sanitizeServerCapacityError(
  rawMessage: string | undefined,
  hasCustomItems: boolean
): string {
  const fallback = hasCustomItems
    ? 'Availability for part of your selection has changed. Please adjust quantities and try again.'
    : 'Selected bottle size has run out.';
  const cleaned = (rawMessage || '').trim();
  if (!cleaned) return fallback;
  if (hasCustomItems && /\b\d*\s*ml\b|30ml|50ml|%\s*oil|oil\s*%/i.test(cleaned)) {
    return fallback;
  }
  return cleaned;
}
