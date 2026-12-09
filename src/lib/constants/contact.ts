export const STUDIO_CONTACT = {
  email: process.env.NEXT_PUBLIC_AGENCY_EMAIL?.trim() || "krishna9151a@gmail.com",
  phone: process.env.NEXT_PUBLIC_AGENCY_PHONE?.trim() || "8169464688",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || "",
} as const;

export function formatTelHref(phone: string): string {
  const cleaned = phone.replace(/[^+\d]/g, "");
  return `tel:${cleaned || "8169464688"}`;
}
