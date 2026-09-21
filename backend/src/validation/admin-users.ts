import { z } from "zod";

export const adminUserIdSchema = z.object({
  userId: z.string().regex(/^[a-f\d]{24}$/i),
});

export const adminUserStatusSchema = z.object({
  isActive: z.boolean(),
}).strict();
