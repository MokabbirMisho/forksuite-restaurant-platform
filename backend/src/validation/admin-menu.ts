import { z } from "zod";

const localizedNameSchema = z.object({
  de: z.string().trim().min(1).max(120),
  en: z.string().trim().max(120).default(""),
}).strict();

const localizedDescriptionSchema = z.object({
  de: z.string().trim().max(1000).default(""),
  en: z.string().trim().max(1000).default(""),
}).strict();

const slugSchema = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120);
const imageUrlSchema = z.union([z.literal(""), z.string().url().max(1000)]).default("");
const mongoIdSchema = z.string().regex(/^[a-f\d]{24}$/i);

export const adminCategoryCreateSchema = z.object({
  slug: slugSchema,
  name: localizedNameSchema,
  description: localizedDescriptionSchema.default({ de: "", en: "" }),
  imageUrl: imageUrlSchema,
  displayOrder: z.number().int().min(0).max(10000).default(0),
  isActive: z.boolean().default(true),
}).strict();

export const adminCategoryUpdateSchema = adminCategoryCreateSchema
  .omit({ slug: true })
  .partial()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required.");

export const adminProductCreateSchema = z.object({
  slug: slugSchema,
  categoryId: mongoIdSchema,
  name: localizedNameSchema,
  description: localizedDescriptionSchema,
  imageUrl: imageUrlSchema,
  basePriceCents: z.number().int().min(0).max(10_000_000),
  visualTone: z.enum(["ember", "olive", "sand", "ink"]).default("sand"),
  dietaryLabels: z.array(z.enum(["vegetarian", "vegan", "halal", "gluten-free", "spicy"])).max(5).default([]),
  displayOrder: z.number().int().min(0).max(10000).default(0),
  isActive: z.boolean().default(true),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
}).strict();

export const adminProductUpdateSchema = adminProductCreateSchema
  .omit({ slug: true })
  .partial()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required.");

export const adminMenuIdSchema = z.object({ id: mongoIdSchema }).strict();

const adminProductOptionSchema = z.object({
  key: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(60),
  name: localizedNameSchema,
  priceDeltaCents: z.number().int().min(0).max(10_000_000),
  isActive: z.boolean().default(true),
}).strict();

export const adminProductOptionsSchema = z.object({
  sizes: z.array(adminProductOptionSchema).max(20),
  extras: z.array(adminProductOptionSchema).max(50),
}).strict().superRefine((value, context) => {
  for (const [field, options] of [["sizes", value.sizes], ["extras", value.extras]] as const) {
    if (new Set(options.map((option) => option.key)).size !== options.length) {
      context.addIssue({ code: "custom", path: [field], message: `Duplicate ${field} keys are not allowed.` });
    }
  }
});
