import { z } from "zod";

const localized = (max: number) => z.object({
  de: z.string().trim().min(1).max(max),
  en: z.string().trim().max(max).default(""),
}).strict();

const imageUrlSchema = z.union([
  z.literal(""),
  z.string().trim().url().max(1000).refine((value) => ["http:", "https:"].includes(new URL(value).protocol)),
]);

export const adminOrderSectionPayloadSchema = z.object({
  heading: localized(180),
  supportingText: localized(1000),
  buttonLabel: localized(80),
  deliveryLabel: localized(80),
  pickupLabel: localized(80),
  backgroundImageUrl: imageUrlSchema,
  backgroundColor: z.string().trim().toLowerCase().regex(/^#[0-9a-f]{6}$/),
  isVisible: z.boolean(),
}).strict();

export const adminOrderSectionRevisionIdSchema = z.object({
  revisionId: z.string().regex(/^[a-f\d]{24}$/i),
}).strict();
