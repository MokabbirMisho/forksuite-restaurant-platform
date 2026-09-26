import { z } from "zod";

export const platformRestaurantCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
  email: z.string().trim().toLowerCase().email().max(254).optional().default(""),
  city: z.string().trim().max(80).optional().default(""),
  planKey: z.string().trim().min(1).max(40).default("starter"),
  trialDays: z.number().int().min(0).max(90).default(14),
}).strict();

export const platformRestaurantListQuerySchema = z.object({
  status: z.enum(["onboarding", "active", "suspended", "archived"]).optional(),
}).strict();

export const platformRestaurantUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().toLowerCase().email().max(254).optional(),
  city: z.string().trim().max(80).optional(),
}).strict();

export const platformRestaurantStatusSchema = z.object({
  status: z.enum(["onboarding", "active", "suspended", "archived"]),
}).strict();
