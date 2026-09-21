import { OrderSectionContentModel } from "../models/OrderSectionContent";
import { RestaurantModel } from "../models/Restaurant";

export const defaultOrderSectionPayload = {
  heading: { de: "Lieferung & Abholung", en: "Delivery & pickup" },
  supportingText: {
    de: "Ehrliches Essen, direkt aus unserer offenen Küche.",
    en: "Honest food, straight from our open kitchen.",
  },
  buttonLabel: { de: "Jetzt bestellen", en: "Order now" },
  deliveryLabel: { de: "Lieferung", en: "Delivery" },
  pickupLabel: { de: "Abholung", en: "Pickup" },
  backgroundImageUrl: "",
  backgroundColor: "#e85d32",
  isVisible: true,
} as const;

function localized(value: { de: string; en: string }) {
  return { de: value.de, en: value.en || value.de };
}

export async function getOrderSectionOperations() {
  const restaurant = await RestaurantModel.findOne({}).select({ ordering: 1 }).lean();
  return {
    delivery: {
      enabled: restaurant?.ordering?.delivery?.enabled ?? true,
      radiusKm: restaurant?.ordering?.delivery?.radiusKm ?? 5,
      flatFeeCents: restaurant?.ordering?.delivery?.flatFeeCents ?? 300,
      minimumOrderCents: restaurant?.ordering?.delivery?.minimumOrderCents ?? 0,
    },
    pickup: { enabled: restaurant?.ordering?.pickup?.enabled ?? true },
  };
}

export async function getPublicOrderSection() {
  const [content, operations] = await Promise.all([
    OrderSectionContentModel.findOne({ singletonKey: "primary" }).select({ published: 1 }).lean(),
    getOrderSectionOperations(),
  ]);
  const published = content?.published ?? defaultOrderSectionPayload;
  return {
    heading: localized(published.heading),
    supportingText: localized(published.supportingText),
    buttonLabel: localized(published.buttonLabel),
    deliveryLabel: localized(published.deliveryLabel),
    pickupLabel: localized(published.pickupLabel),
    backgroundImageUrl: published.backgroundImageUrl,
    backgroundColor: published.backgroundColor,
    isVisible: published.isVisible,
    operations,
  };
}
