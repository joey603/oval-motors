export type Vehicle = {
  id: string;
  brand: string;
  model: string;
  year: number;
  km: number;
  price: number;
  fuel: string;
  transmission: string;
  color: string;
  description: string;
  featured?: boolean;
  images: string[];
};

export type SiteConfig = {
  brand: string;
  brandSecondary: string;
  brandFull: string;
  tagline: string;
  legalName: string;
  contactName: string;
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  address: string;
  city: string;
  hours: { day: string; time: string }[];
  facebook: string;
};
