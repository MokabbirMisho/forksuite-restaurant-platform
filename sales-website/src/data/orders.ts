import { z } from "zod";
import { withTenant } from "./tenant";

const orderResponseSchema = z.object({
  orderNumber: z.string(),
  trackingToken: z.string(),
  status: z.enum(["accepted", "payment_pending"]),
  fulfilmentType: z.enum(["delivery", "pickup"]),
  pricing: z.object({
    currency: z.literal("EUR"),
    itemsSubtotalCents: z.number().int().nonnegative(),
    discountCents: z.number().int().nonnegative(),
    deliveryFeeCents: z.number().int().nonnegative(),
    tipCents: z.number().int().nonnegative(),
    totalCents: z.number().int().nonnegative(),
  }),
  createdAt: z.string(),
});

export type OrderResult = z.infer<typeof orderResponseSchema>;

export type SubmitOrderInput = {
  locale: "de" | "en";
  customer: { fullName: string; email: string; phone: string };
  fulfilment: {
    type: "delivery" | "pickup";
    timing: "asap" | "scheduled";
    scheduledFor?: string;
    address?: {
      street: string;
      postalCode: string;
      city: string;
    };
  };
  items: Array<{
    productId: string;
    quantity: number;
    sizeKey?: string;
    extraKeys: string[];
    note?: string;
  }>;
  paymentMethod: "cash";
  termsAccepted: true;
};

export async function submitOrder(input: SubmitOrderInput): Promise<OrderResult> {
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_API_URL ?? "http://127.0.0.1:4000";
  const response = await fetch(await withTenant(`${backendUrl}/api/v1/orders`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const errorPayload = z
      .object({ error: z.object({ message: z.string() }) })
      .safeParse(payload);
    throw new Error(
      errorPayload.success ? errorPayload.data.error.message : "Order submission failed.",
    );
  }

  return orderResponseSchema.parse(payload);
}
