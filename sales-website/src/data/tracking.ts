import { z } from "zod";

export const trackingStatuses = [
  "payment_pending",
  "payment_successful",
  "accepted",
  "preparing",
  "ready_for_pickup",
  "out_for_delivery",
  "picked_up",
  "delivered",
  "payment_failed",
  "payment_review",
  "cancelled",
  "refund_pending",
  "refunded",
] as const;

const trackingResponseSchema = z.object({
  orderNumber: z.string(),
  status: z.enum(trackingStatuses),
  fulfilment: z.object({
    type: z.enum(["delivery", "pickup"]),
    timing: z.enum(["asap", "scheduled"]),
    scheduledFor: z.string().nullable(),
  }),
  items: z.array(z.object({
    name: z.string(),
    quantity: z.number().int().positive(),
    lineTotalCents: z.number().int().nonnegative(),
  })),
  pricing: z.object({
    currency: z.literal("EUR"),
    itemsSubtotalCents: z.number().int().nonnegative(),
    discountCents: z.number().int().nonnegative(),
    deliveryFeeCents: z.number().int().nonnegative(),
    tipCents: z.number().int().nonnegative(),
    totalCents: z.number().int().nonnegative(),
  }),
  statusHistory: z.array(z.object({
    status: z.enum(trackingStatuses),
    at: z.string(),
  })),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type TrackingResult = z.infer<typeof trackingResponseSchema>;
export type TrackingStatus = (typeof trackingStatuses)[number];

export async function fetchOrderTracking(orderNumber: string, token: string) {
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_API_URL ?? "http://127.0.0.1:4000";
  const response = await fetch(
    `${backendUrl}/api/v1/orders/${encodeURIComponent(orderNumber)}/tracking`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    },
  );

  if (!response.ok) throw new Error("TRACKING_NOT_FOUND");
  return trackingResponseSchema.parse(await response.json());
}
