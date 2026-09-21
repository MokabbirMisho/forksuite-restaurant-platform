import { z } from "zod";

const mongoIdSchema = z.string().regex(/^[a-f\d]{24}$/i);
const titleSchema = z.object({ de: z.string().trim().min(1).max(160), en: z.string().trim().max(160).default("") }).strict();
const subtitleSchema = z.object({ de: z.string().trim().max(300).default(""), en: z.string().trim().max(300).default("") }).strict();
const buttonLabelSchema = z.object({ de: z.string().trim().max(80).default(""), en: z.string().trim().max(80).default("") }).strict();
const dateTimeSchema = z.union([z.literal(""), z.iso.datetime({ offset: true })]).transform((value) => value || null);
const imageUrlSchema = z.union([z.literal(""), z.string().trim().url().max(1000).refine((value) => ["http:", "https:"].includes(new URL(value).protocol))]);
const safeLinkSchema = z.string().trim().max(1000).refine((value) => {
  if (!value) return true;
  if (value.startsWith("#")) return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; }
}, "Use an internal path, page anchor, or http/https URL.");

const fields = {
  title: titleSchema,
  subtitle: subtitleSchema,
  buttonLabel: buttonLabelSchema,
  buttonUrl: safeLinkSchema.default(""),
  desktopImageUrl: imageUrlSchema.default(""),
  mobileImageUrl: imageUrlSchema.default(""),
  textPosition: z.enum(["left", "center", "right"]).default("left"),
  overlayOpacity: z.number().int().min(0).max(90).default(35),
  displayOrder: z.number().int().min(0).max(10000).default(0),
  status: z.enum(["draft", "published"]).default("draft"),
  isActive: z.boolean().default(true),
  startsAt: dateTimeSchema.default(""),
  endsAt: dateTimeSchema.default(""),
};

export const adminSliderSettingsSchema = z.object({ isEnabled: z.boolean() }).strict();

export const adminSlideCreateSchema = z.object(fields).strict().superRefine((value, context) => {
  if (value.startsAt && value.endsAt && new Date(value.startsAt) >= new Date(value.endsAt)) {
    context.addIssue({ code: "custom", path: ["endsAt"], message: "End time must be after the start time." });
  }
  if (Boolean(value.buttonLabel.de) !== Boolean(value.buttonUrl)) {
    context.addIssue({ code: "custom", path: ["buttonUrl"], message: "German button label and destination must be provided together." });
  }
});

export const adminSlideUpdateSchema = z.object({
  title: titleSchema.optional(),
  subtitle: subtitleSchema.optional(),
  buttonLabel: buttonLabelSchema.optional(),
  buttonUrl: safeLinkSchema.optional(),
  desktopImageUrl: imageUrlSchema.optional(),
  mobileImageUrl: imageUrlSchema.optional(),
  textPosition: z.enum(["left", "center", "right"]).optional(),
  overlayOpacity: z.number().int().min(0).max(90).optional(),
  displayOrder: z.number().int().min(0).max(10000).optional(),
  status: z.enum(["draft", "published"]).optional(),
  isActive: z.boolean().optional(),
  startsAt: dateTimeSchema.optional(),
  endsAt: dateTimeSchema.optional(),
}).strict().refine((value) => Object.keys(value).length > 0, "At least one field is required.");

export const adminSlideIdSchema = z.object({ id: mongoIdSchema }).strict();
