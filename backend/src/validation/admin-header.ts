import { z } from "zod";

const localizedLabelSchema = z.object({
  de: z.string().trim().min(1).max(80),
  en: z.string().trim().max(80).default(""),
}).strict();

const safeLinkSchema = z.string().trim().min(1).max(1000).refine((value) => {
  if (value.startsWith("#")) return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}, "Use an internal path, page anchor, or http/https URL.");

const logoUrlSchema = z.union([
  z.literal(""),
  z.string().trim().url().max(1000).refine((value) => ["http:", "https:"].includes(new URL(value).protocol)),
]);

export const adminHeaderSettingsSchema = z.object({
  displayName: z.string().trim().min(1).max(120),
  logoUrl: logoUrlSchema,
  locationLabel: z.string().trim().max(80),
  orderButton: z.object({
    label: localizedLabelSchema,
    isVisible: z.boolean(),
  }).strict(),
  languageSwitcherVisible: z.boolean(),
  phoneShortcutVisible: z.boolean(),
}).strict();

export const adminNavigationItemCreateSchema = z.object({
  key: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
  label: localizedLabelSchema,
  url: safeLinkSchema,
  displayOrder: z.number().int().min(0).max(10000),
  isActive: z.boolean(),
  showDesktop: z.boolean(),
  showMobile: z.boolean(),
}).strict();

export const adminNavigationItemUpdateSchema = adminNavigationItemCreateSchema.omit({ key: true }).partial().strict()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required.");

export const adminNavigationKeySchema = z.object({
  key: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
}).strict();
