export interface PhoneValidationResult {
  isValid: boolean;
  normalized: string;
  formatted: string;
  error: string;
}

/**
 * Validates and normalizes Malaysian phone numbers to +60 format.
 * Accepts: +6012-345 6789, 60123456789, 012-3456789, 011-12345678, etc.
 */
export function validateMalaysianPhone(rawInput: string): PhoneValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      isValid: false,
      normalized: '',
      formatted: '',
      error: 'Please enter a Malaysian mobile number (e.g. +6012-345 6789).',
    };
  }

  const compact = trimmed.replace(/[\s()-]/g, '');
  const match = compact.match(/^(?:\+?60|0)(1\d{8,9})$/);
  if (!match) {
    return {
      isValid: false,
      normalized: '',
      formatted: '',
      error: 'Enter a valid Malaysian +60 mobile number (e.g. +6012-345 6789 or 011-12345678).',
    };
  }

  const subscriber = match[1]; // e.g. 123456789 (9 digits) or 1112345678 (10 digits)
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
  const trimmed = rawEmail.trim();
  if (!trimmed) {
    return { isValid: true, error: '' };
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
