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
  const match = compact.match(/^(?:(?:\+?60|0060|0))(1\d{8,9})$/);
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
