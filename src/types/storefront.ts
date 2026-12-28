export type TemplateId =
  | "kirana-fresh"
  | "salon-luxe"
  | "food-warm"
  | "service-pro";

export interface StorefrontBusiness {
  name: string;
  category: string;
  tagline: string;
  ownerName?: string;
}

export interface StorefrontLocation {
  formattedAddress: string;
  lat: number;
  lng: number;
  landmark?: string;
  googleMapsUrl: string;
  serviceRadiusKm: number;
}

export interface StorefrontService {
  title: string;
  description: string;
  startingPriceINR: number | null;
  isAvailable: boolean;
}

export interface StorefrontContact {
  phone: string;
  whatsappNumber: string;
  upiId?: string;
}

export interface StorefrontOperations {
  openingHours: string;
  weeklyOff?: string;
  homeDelivery: boolean;
  acceptsUPI: boolean;
  acceptsCash: boolean;
}

export interface StorefrontMedia {
  shopPhotoUrl?: string;
  qrCodeDataUrl?: string;
  whatsappStickerDataUrl?: string;
}

export interface StorefrontSeo {
  metaDescription: string;
  keywords: string[];
}

export interface Storefront {
  id: string;
  slug: string;
  templateId: TemplateId;
  language: string;
  business: StorefrontBusiness;
  location: StorefrontLocation;
  services: StorefrontService[];
  contact: StorefrontContact;
  operations: StorefrontOperations;
  media: StorefrontMedia;
  seo: StorefrontSeo;
  createdAt: string;
  updatedAt: string;
}

export type CreateStorefrontInput = Omit<
  Storefront,
  "id" | "slug" | "createdAt" | "updatedAt"
> & {
  slug?: string;
};
