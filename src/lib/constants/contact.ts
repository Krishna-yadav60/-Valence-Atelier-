export const STUDIO_CONTACT = {
  email: process.env.NEXT_PUBLIC_AGENCY_EMAIL?.trim() || "krishna9151a@gmail.com",
  phone: process.env.NEXT_PUBLIC_AGENCY_PHONE?.trim() || "8052289204",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || "",
  instagram:
    process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() ||
    "https://www.instagram.com/valence.digital_?knvt=MTllYnViY3ZtN3RwZQ==",
} as const;

export function formatTelHref(phone: string): string {
  const cleaned = phone.replace(/[^+\d]/g, "");
  return `tel:${cleaned || "8052289204"}`;
}
