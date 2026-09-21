import { z } from "zod";

const mongoIdSchema = z.string().regex(/^[a-f\d]{24}$/i);
const dateTimeSchema = z.union([z.literal(""), z.iso.datetime({ offset: true })]).transform((value) => value || null);
const colorSchema = z.string().trim().toLowerCase().regex(/^#[0-9a-f]{6}$/);
const messageSchema = z.object({
  de: z.string().trim().min(1).max(180),
  en: z.string().trim().max(180).default(""),
}).strict();
const linkSchema = z.string().trim().max(1000).refine((value) => {
  if (!value) return true;
  if (value.startsWith("#")) return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}, "Use an internal path or an http/https URL.");

const fields = {
  message: messageSchema,
  linkUrl: linkSchema.default(""),
  startsAt: dateTimeSchema.default(""),
  endsAt: dateTimeSchema.default(""),
  backgroundColor: colorSchema.default("#171512"),
  textColor: colorSchema.default("#f7f3ea"),
  displayOrder: z.number().int().min(0).max(10000).default(0),
  status: z.enum(["draft", "published"]).default("draft"),
  isActive: z.boolean().default(true),
};

export const adminNewsTickerCreateSchema = z.object(fields).strict().refine(
  (value) => !value.startsAt || !value.endsAt || new Date(value.startsAt) < new Date(value.endsAt),
  { path: ["endsAt"], message: "End time must be after the start time." },
);

export const adminNewsTickerUpdateSchema = z.object({
  message: messageSchema.optional(),
  linkUrl: linkSchema.optional(),
  startsAt: dateTimeSchema.optional(),
  endsAt: dateTimeSchema.optional(),
  backgroundColor: colorSchema.optional(),
  textColor: colorSchema.optional(),
  displayOrder: z.number().int().min(0).max(10000).optional(),
  status: z.enum(["draft", "published"]).optional(),
  isActive: z.boolean().optional(),
}).strict()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required.");

export const adminNewsTickerIdSchema = z.object({ id: mongoIdSchema }).strict();
