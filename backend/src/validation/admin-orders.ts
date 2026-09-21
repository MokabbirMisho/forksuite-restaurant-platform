import { z } from "zod";

import { orderStatuses } from "../models/Order";

export const adminOrderListQuerySchema = z.object({
  status: z.enum(orderStatuses).optional(),
  q: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const adminOrderStatusSchema = z
  .object({
    orderNumber: z.string().regex(/^FS-\d{8}-[A-Z0-9]{6}$/),
    status: z.enum([
      "preparing",
      "ready_for_pickup",
      "out_for_delivery",
      "picked_up",
      "delivered",
      "cancelled",
    ]),
  })
  .strict();
