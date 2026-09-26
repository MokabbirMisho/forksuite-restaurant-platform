export const locales = ["de", "en"] as const;

export type Locale = (typeof locales)[number];
export type LocalizedText = Record<Locale, string>;

export type MenuProduct = {
  id: string;
  categoryId: string;
  name: LocalizedText;
  description: LocalizedText;
  priceCents: number;
  badges: LocalizedText[];
  tone: "ember" | "olive" | "sand" | "ink";
  imageUrl: string;
  available: boolean;
  sizes: MenuProductOption[];
  extras: MenuProductOption[];
};

export type MenuProductOption = {
  key: string;
  name: LocalizedText;
  priceDeltaCents: number;
};

// Brand and fulfilment defaults remain presentation configuration until the
// restaurant-settings API is added. Menu data already comes from the backend.
export const restaurant = {
  name: "Ember & Oak",
  shortDescription: {
    de: "Ehrliches Essen, direkt aus unserer offenen Küche.",
    en: "Honest food, straight from our open kitchen.",
  },
  address: "Kastanienallee 42, 10119 Berlin",
  phone: "+49 30 555 0182",
  email: "hello@emberandoak.example",
  deliveryFeeCents: 300,
  minimumDeliveryCents: 2000,
  currency: "EUR",
  orderingOpen: true,
  nextPickupMinutes: 25,
  nextDeliveryMinutes: 45,
} as const;
