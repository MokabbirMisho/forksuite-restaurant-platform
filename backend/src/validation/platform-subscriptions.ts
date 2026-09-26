import { z } from "zod";
export const platformSubscriptionStatusSchema = z.object({ status: z.enum(["trial", "active", "past_due", "cancelled", "expired"]) }).strict();
