import { z } from "zod";

export const trackingRequestSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .regex(/^FS-\d{8}-[A-F0-9]{6}$/, "Invalid order number."),
  token: z.string().trim().min(20).max(200),
}).strict();
