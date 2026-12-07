import type { SiteConfig } from "@/lib/types";

export const site: SiteConfig = {
  brand: "OVAL",
  brandSecondary: "MOTORS",
  brandFull: "OVAL MOTORS",
  tagline: "יבוא ושיווק רכבי יוקרה",
  legalName: "אובל מוטורס בע״מ",
  contactName: "מיכאל",
  phone: "0543162033",
  phoneDisplay: "054-3162033",
  whatsapp: "972543162033",
  address: "אגוז 25",
  city: "אשדוד",
  hours: [
    { day: "ראשון – חמישי", time: "08:30 – 19:00" },
    { day: "שישי", time: "08:00 – 14:00" },
    { day: "שבת", time: "סגור" },
  ],
  facebook: "https://www.facebook.com/mmtradeincars/",
};

export const navLinks = [
  { href: "/", label: "ראשי" },
  { href: "/about", label: "אודות" },
  { href: "/stock", label: "המלאי" },
  { href: "/sell", label: "מכירת רכב" },
  { href: "/contact", label: "צור קשר" },
] as const;

export function whatsappUrl(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
