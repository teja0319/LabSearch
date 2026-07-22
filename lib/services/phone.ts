/** Indian phone number normalization and pincode validation. */

export function normalizePhone(raw: string): string | null {
  if (!raw) return null;
  let digits = raw.replace(/[^0-9+]/g, "");

  // Handle +91 prefix
  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.startsWith("91") && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = digits.slice(1);

  // Indian mobile: 10 digits starting with 6-9
  if (/^[6-9]\d{9}$/.test(digits)) {
    return "+91" + digits;
  }

  // Indian landline: might be 10 or 11 digits with area code
  if (/^\d{10,11}$/.test(digits)) {
    return "+91" + digits;
  }

  return null;
}

export function validPincode(pin: string): boolean {
  return /^[1-9]\d{5}$/.test(pin.trim());
}

export function normalizeEmail(email: string): string | null {
  if (!email) return null;
  const trimmed = email.trim().toLowerCase();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return trimmed;
  return null;
}

export function maskMobile(mobile: string): string {
  if (!mobile || mobile.length < 6) return "***";
  return mobile.slice(0, 4) + "****" + mobile.slice(-2);
}

export const ALLOWED_RADII_KM = [20, 30, 50, 100] as const;
export type RadiusKm = (typeof ALLOWED_RADII_KM)[number];

export function validateRadius(value: number): number {
  if (!ALLOWED_RADII_KM.includes(value as RadiusKm)) {
    throw new Error(`Radius must be one of ${ALLOWED_RADII_KM.join(", ")} km (maximum 100)`);
  }
  return value;
}
