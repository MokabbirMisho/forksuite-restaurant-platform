import { z } from "zod";
export const platformPlanCreateSchema = z.object({ key: z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/).max(40), name: z.string().trim().min(2).max(80), description: z.string().trim().max(240).default(""), monthlyPriceCents: z.number().int().min(0), features: z.array(z.string().trim().min(1).max(100)).max(30).default([]) }).strict();
export const platformPlanUpdateSchema = platformPlanCreateSchema.omit({ key: true }).partial().strict();
