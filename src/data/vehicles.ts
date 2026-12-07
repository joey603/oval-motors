import type { Vehicle } from "@/lib/types";

/** Catalogue — photos presse / constructeur (suffixe -press = bust cache) */
export const vehicles: Vehicle[] = [
  {
    id: "mercedes-gle-53-coupe",
    brand: "Mercedes-AMG",
    model: "GLE 53 Coupe",
    year: 2023,
    km: 0,
    price: 0,
    fuel: "בנזין",
    transmission: "אוטומט",
    color: "אפור",
    featured: true,
    description:
      "Mercedes-AMG GLE 53 Coupe — נוכחות ספורטיבית ויוקרה גרמנית. לפרטים והזמנות פנו למיכאל.",
    images: ["/cars/gle53-press.jpg"],
  },
  {
    id: "bmw-x6-40i",
    brand: "BMW",
    model: "X6 40i",
    year: 2023,
    km: 0,
    price: 0,
    fuel: "בנזין",
    transmission: "אוטומט",
    color: "שחור",
    featured: true,
    description:
      "BMW X6 40i — קופה-SUV עם עיצוב חד וביצועים חזקים. לפרטים והזמנות פנו למיכאל.",
    images: ["/cars/x6-press.jpg"],
  },
  {
    id: "mercedes-cle-53-amg",
    brand: "Mercedes-AMG",
    model: "CLE 53 AMG",
    year: 2024,
    km: 0,
    price: 0,
    fuel: "בנזין",
    transmission: "אוטומט",
    color: "אפור",
    featured: true,
    description:
      "Mercedes-AMG CLE 53 — כוכב המלאי. קופה פרמיום עם אופי AMG מלא. לפרטים והזמנות פנו למיכאל.",
    images: ["/cars/cle53-press.jpg"],
  },
  {
    id: "bmw-m4-competition",
    brand: "BMW",
    model: "M4 Competition",
    year: 2023,
    km: 0,
    price: 0,
    fuel: "בנזין",
    transmission: "אוטומט",
    color: "כחול",
    featured: true,
    description:
      "BMW M4 Competition — ביצועים טהורים ועיצוב חד. לפרטים והזמנות פנו למיכאל.",
    images: ["/cars/m4-press.jpg"],
  },
  {
    id: "range-rover-sport",
    brand: "Range Rover",
    model: "Sport",
    year: 2023,
    km: 0,
    price: 0,
    fuel: "בנזין / דיזל",
    transmission: "אוטומט",
    color: "אפור",
    featured: false,
    description:
      "Range Rover Sport — יוקרה בריטית, נוחות ונוכחות. לפרטים והזמנות פנו למיכאל.",
    images: ["/cars/rrsport-press.jpg"],
  },
];

export function getVehicle(id: string) {
  return vehicles.find((v) => v.id === id);
}

export function getFeaturedVehicles(limit = 5) {
  return vehicles.filter((v) => v.featured).slice(0, limit);
}

export function formatPrice(price: number) {
  if (!price) return "לפרטים והזמנות";
  return new Intl.NumberFormat("he-IL", {
    style: "currency",
    currency: "ILS",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatKm(km: number) {
  if (!km) return "לפי פרטים";
  return `${new Intl.NumberFormat("he-IL").format(km)} ק״מ`;
}
