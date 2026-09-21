import { z } from "zod";

const localized = (max: number, required = true) => z.object({
  de: required ? z.string().trim().min(1).max(max) : z.string().trim().max(max),
  en: z.string().trim().max(max).default(""),
}).strict();

const imageUrlSchema = z.union([
  z.literal(""),
  z.string().trim().url().max(1000).refine((value) => ["http:", "https:"].includes(new URL(value).protocol)),
]);

export const adminAboutPayloadSchema = z.object({
  eyebrow: localized(80),
  heading: localized(180),
  description: localized(4000),
  mainImageUrl: imageUrlSchema,
  mainImageAlt: localized(300, false),
  secondaryImageUrl: imageUrlSchema,
  secondaryImageAlt: localized(300, false),
  highlights: z.array(z.object({
    label: localized(80),
    value: localized(120),
  }).strict()).max(6),
  layout: z.enum(["image-left", "image-right"]),
  isVisible: z.boolean(),
}).strict().superRefine((value, context) => {
  if (value.mainImageUrl && !value.mainImageAlt.de) {
    context.addIssue({ code: "custom", path: ["mainImageAlt", "de"], message: "German alt text is required when a main image is used." });
  }
  if (value.secondaryImageUrl && !value.secondaryImageAlt.de) {
    context.addIssue({ code: "custom", path: ["secondaryImageAlt", "de"], message: "German alt text is required when a secondary image is used." });
  }
});

export const adminAboutRevisionIdSchema = z.object({
  revisionId: z.string().regex(/^[a-f\d]{24}$/i),
}).strict();
