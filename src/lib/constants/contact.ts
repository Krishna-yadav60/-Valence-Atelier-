export const STUDIO_CONTACT = {
  email: process.env.NEXT_PUBLIC_AGENCY_EMAIL?.trim() || "krishna9151a@gmail.com",
  phone: process.env.NEXT_PUBLIC_AGENCY_PHONE?.trim() || "+91 80522 89204",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || "",
  instagram:
    process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() ||
    "https://www.instagram.com/valence.digital_?knvt=MTllYnViY3ZtN3RwZQ==",
} as const;

function digitsOnly(value: string): string {
  return value.replace(/[^0-9]/g, "");
}

/** Display Indian numbers as +91 XXXXX XXXXX; leave other formats untouched. */
export function formatPhoneDisplay(phone: string): string {
  const digits = digitsOnly(phone);
  const local =
    digits.length === 12 && digits.startsWith("91")
      ? digits.slice(2)
      : digits.length === 10
        ? digits
        : null;
  if (local) return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  return phone;
}

export function formatTelHref(phone: string): string {
  const digits = digitsOnly(phone);
  if (digits.length === 10) return `tel:+91${digits}`;
  if (digits) return `tel:+${digits}`;
  return "tel:+918052289204";
}

export function formatWhatsAppHref(number: string): string {
  const digits = digitsOnly(number);
  const withCountry = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${withCountry}`;
}
