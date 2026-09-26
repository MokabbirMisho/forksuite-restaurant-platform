import { z } from "zod";

export const platformRestaurantAdminCreateSchema = z.object({
  restaurantId: z.string().regex(/^[a-f\d]{24}$/i),
  email: z.string().trim().toLowerCase().email().max(254),
  displayName: z.string().trim().min(2).max(100),
  password: z.string().min(8).max(200),
}).strict();
