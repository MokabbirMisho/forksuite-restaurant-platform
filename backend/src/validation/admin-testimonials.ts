import { z } from "zod";

const localized = (max: number, required = true) => z.object({
  de: required ? z.string().trim().min(1).max(max) : z.string().trim().max(max),
  en: z.string().trim().max(max).default(""),
}).strict();

const optionalImageUrl = z.union([
  z.literal(""),
  z.string().trim().url().max(1000).refine((value) => ["http:", "https:"].includes(new URL(value).protocol)),
]);

const testimonialSchema = z.object({
  key: z.string().trim().regex(/^[a-z0-9][a-z0-9-]{7,79}$/),
  customerName: z.string().trim().min(1).max(120),
  customerDetail: localized(160, false),
  quote: localized(1000),
  avatarUrl: optionalImageUrl,
  rating: z.number().int().min(1).max(5),
  displayOrder: z.number().int().min(0).max(999),
  isActive: z.boolean(),
}).strict();

export const adminTestimonialsPayloadSchema = z.object({
  eyebrow: localized(80),
  heading: localized(180),
  description: localized(600, false),
  testimonials: z.array(testimonialSchema).max(12),
  isVisible: z.boolean(),
}).strict().superRefine((value, context) => {
  const keys = new Set<string>();
  value.testimonials.forEach((testimonial, index) => {
    if (keys.has(testimonial.key)) context.addIssue({ code: "custom", path: ["testimonials", index, "key"], message: "Testimonial keys must be unique." });
    keys.add(testimonial.key);
  });
});

export const adminTestimonialsRevisionIdSchema = z.object({ revisionId: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
