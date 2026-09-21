import { z } from "zod";

export const adminCustomerListQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
});

export const adminCustomerReferenceSchema = z.object({
  customerRef: z.string().regex(/^[a-f\d]{24}$/i),
}).strict();
