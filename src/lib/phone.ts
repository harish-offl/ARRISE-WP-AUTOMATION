const DEFAULT_COUNTRY_CODE = "91";

export type PhoneResult = {
  valid: boolean;
  normalized: string;
  reason?: string;
};

/**
 * Normalizes a phone number to E.164-ish format. Defaults to India (+91).
 * Business numbers are NOT treated as consent — this only validates format.
 */
export function normalizePhone(raw: string, countryCode = DEFAULT_COUNTRY_CODE): PhoneResult {
  if (!raw || !raw.trim()) {
    return { valid: false, normalized: "", reason: "Missing phone number" };
  }

  let value = raw.trim().replace(/[\s\-().]/g, "").replace(/^whatsapp:/i, "");

  if (value.startsWith("00")) value = `+${value.slice(2)}`;

  if (value.startsWith("+")) {
    const digits = value.slice(1).replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15) {
      return { valid: false, normalized: value, reason: "Invalid length" };
    }
    return { valid: true, normalized: `+${digits}` };
  }

  const digits = value.replace(/\D/g, "");
  if (digits.length === 10) {
    return { valid: true, normalized: `+${countryCode}${digits}` };
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return { valid: true, normalized: `+${countryCode}${digits.slice(1)}` };
  }
  if (digits.length > 10 && digits.length <= 15) {
    return { valid: true, normalized: `+${digits}` };
  }
  return { valid: false, normalized: digits ? `+${digits}` : "", reason: "Invalid length" };
}

export function maskPhone(phone: string): string {
  if (phone.length < 6) return phone;
  return `${phone.slice(0, 3)}••••${phone.slice(-3)}`;
}
