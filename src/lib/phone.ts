/**
 * Normalize a Kazakhstan phone number to +7XXXXXXXXXX.
 * Accepts "8 701 123 45 67", "+7 (701) 123-45-67", "7011234567", etc.
 * Returns null when it cannot be interpreted as a valid 11-digit +7 number.
 */
export function normalizePhone(input: string): string | null {
  let digits = (input || "").replace(/\D/g, "");
  if (digits.length === 10) digits = "7" + digits;
  if (digits.length === 11 && digits.startsWith("8")) digits = "7" + digits.slice(1);
  if (digits.length !== 11 || !digits.startsWith("7")) return null;
  return "+" + digits;
}

export function formatPhone(phone: string): string {
  const d = phone.replace(/\D/g, "");
  if (d.length !== 11) return phone;
  return `+${d[0]} ${d.slice(1, 4)} ${d.slice(4, 7)} ${d.slice(7, 9)} ${d.slice(9)}`;
}

/** wa.me link; `number` may be in any format. */
export function whatsappLink(number: string, text?: string): string {
  const d = (number || "").replace(/\D/g, "");
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${d}${q}`;
}
