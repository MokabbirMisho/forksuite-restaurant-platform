import { z } from "zod";

const localized = (max: number, required = true) => z.object({
  de: required ? z.string().trim().min(1).max(max) : z.string().trim().max(max),
  en: z.string().trim().max(max).default(""),
}).strict();

const imageUrlSchema = z.string().trim().url().max(1000).refine(
  (value) => ["http:", "https:"].includes(new URL(value).protocol),
  "Image URL must use HTTP or HTTPS.",
);

const galleryImageSchema = z.object({
  key: z.string().trim().regex(/^[a-z0-9][a-z0-9-]{7,79}$/),
  imageUrl: imageUrlSchema,
  alt: localized(300),
  caption: localized(300, false),
  displayOrder: z.number().int().min(0).max(999),
  isActive: z.boolean(),
}).strict();

export const adminGalleryPayloadSchema = z.object({
  eyebrow: localized(80),
  heading: localized(180),
  description: localized(600, false),
  images: z.array(galleryImageSchema).max(12),
  isVisible: z.boolean(),
}).strict().superRefine((value, context) => {
  const keys = new Set<string>();
  value.images.forEach((image, index) => {
    if (keys.has(image.key)) context.addIssue({ code: "custom", path: ["images", index, "key"], message: "Image keys must be unique." });
    keys.add(image.key);
  });
});

export const adminGalleryRevisionIdSchema = z.object({
  revisionId: z.string().regex(/^[a-f\d]{24}$/i),
}).strict();
