import "server-only";

import { z } from "zod";
import { withTenant } from "./tenant";

const localizedTextSchema = z.object({ de: z.string(), en: z.string() });

const orderSectionResponseSchema = z.object({
  heading: localizedTextSchema,
  supportingText: localizedTextSchema,
  buttonLabel: localizedTextSchema,
  deliveryLabel: localizedTextSchema,
  pickupLabel: localizedTextSchema,
  backgroundImageUrl: z.string(),
  backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  isVisible: z.boolean(),
  operations: z.object({
    delivery: z.object({
      enabled: z.boolean(),
      radiusKm: z.number().nonnegative(),
      flatFeeCents: z.number().int().nonnegative(),
      minimumOrderCents: z.number().int().nonnegative(),
    }),
    pickup: z.object({ enabled: z.boolean() }),
  }),
});

export type PublicOrderSection = z.infer<typeof orderSectionResponseSchema>;

const fallback: PublicOrderSection = {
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
  operations: {
    delivery: { enabled: true, radiusKm: 5, flatFeeCents: 300, minimumOrderCents: 0 },
    pickup: { enabled: true },
  },
};

export async function getOrderSectionData(): Promise<PublicOrderSection> {
  const backendUrl = process.env.BACKEND_API_URL ?? "http://127.0.0.1:4000";
  try {
    const response = await fetch(await withTenant(`${backendUrl}/api/v1/content/order-section`), { cache: "no-store" });
    if (!response.ok) return fallback;
    return orderSectionResponseSchema.parse(await response.json());
  } catch {
    return fallback;
  }
}
