import { z } from "zod";

const productSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid product identifier.");

const checkoutItemSchema = z.object({
  productId: productSlugSchema,
  quantity: z.number().int().min(1).max(99),
  sizeKey: z.string().trim().min(1).max(60).optional(),
  extraKeys: z
    .array(z.string().trim().min(1).max(60))
    .max(20)
    .refine((keys) => new Set(keys).size === keys.length, "Duplicate extras are not allowed.")
    .default([]),
  note: z.string().trim().max(250).optional(),
}).strict();

const addressSchema = z.object({
  street: z.string().trim().min(3).max(120),
  postalCode: z.string().trim().min(3).max(12),
  city: z.string().trim().min(2).max(80),
  additionalInfo: z.string().trim().max(250).optional(),
}).strict();

export const checkoutOrderSchema = z
  .object({
    locale: z.enum(["de", "en"]),
    customer: z.object({
      fullName: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(254),
      phone: z.string().trim().min(6).max(30),
    }).strict(),
    fulfilment: z.object({
      type: z.enum(["delivery", "pickup"]),
      timing: z.enum(["asap", "scheduled"]),
      scheduledFor: z.string().datetime({ offset: true }).optional(),
      address: addressSchema.optional(),
    }).strict(),
    items: z.array(checkoutItemSchema).min(1).max(100),
    paymentMethod: z.literal("cash"),
    termsAccepted: z.literal(true),
  })
  .strict()
  .superRefine((order, context) => {
    if (order.fulfilment.type === "delivery" && !order.fulfilment.address) {
      context.addIssue({
        code: "custom",
        path: ["fulfilment", "address"],
        message: "A delivery address is required.",
      });
    }

    if (order.fulfilment.timing === "scheduled" && !order.fulfilment.scheduledFor) {
      context.addIssue({
        code: "custom",
        path: ["fulfilment", "scheduledFor"],
        message: "A scheduled time is required.",
      });
    }

    if (
      order.fulfilment.scheduledFor &&
      Date.parse(order.fulfilment.scheduledFor) <= Date.now()
    ) {
      context.addIssue({
        code: "custom",
        path: ["fulfilment", "scheduledFor"],
        message: "The scheduled time must be in the future.",
      });
    }

    if (
      order.fulfilment.scheduledFor &&
      Date.parse(order.fulfilment.scheduledFor) > Date.now() + 30 * 24 * 60 * 60 * 1000
    ) {
      context.addIssue({
        code: "custom",
        path: ["fulfilment", "scheduledFor"],
        message: "The scheduled time cannot be more than 30 days ahead.",
      });
    }
  });

/**
 * Prices are deliberately absent. The order service must load products and
 * calculate every amount on the server instead of trusting browser totals.
 */
export type CheckoutOrderInput = z.infer<typeof checkoutOrderSchema>;
