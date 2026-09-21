import { z } from "zod";

const localized = z.object({ de: z.string().trim().min(1).max(300), en: z.string().trim().max(300).default("") }).strict();
const optionalHttpUrl = z.union([z.literal(""), z.string().trim().url().max(1000).refine((value) => ["http:", "https:"].includes(new URL(value).protocol))]);
const colour = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const adminGeneralSettingsSchema = z.object({
  identity: z.object({
    name: z.string().trim().min(1).max(120), logoUrl: optionalHttpUrl, tagline: localized,
    defaultLocale: z.enum(["de", "en"]), enabledLocales: z.array(z.enum(["de", "en"])).min(1).max(2),
  }).strict(),
  ordering: z.object({
    onlineOrderingEnabled: z.boolean(),
    delivery: z.object({ enabled: z.boolean(), radiusKm: z.number().min(0.1).max(100), flatFeeCents: z.number().int().min(0).max(100000), minimumOrderCents: z.number().int().min(0).max(1000000) }).strict(),
    pickup: z.object({ enabled: z.boolean() }).strict(),
    allowAsap: z.boolean(), allowScheduled: z.boolean(),
  }).strict(),
  theme: z.object({ primaryColor: colour, accentColor: colour, inkColor: colour, backgroundColor: colour }).strict(),
}).strict().superRefine((value, context) => {
  const locales = new Set(value.identity.enabledLocales);
  if (locales.size !== value.identity.enabledLocales.length) context.addIssue({ code: "custom", path: ["identity", "enabledLocales"], message: "Enabled languages must be unique." });
  if (!locales.has("de")) context.addIssue({ code: "custom", path: ["identity", "enabledLocales"], message: "German must remain enabled in Version 1." });
  if (!locales.has(value.identity.defaultLocale)) context.addIssue({ code: "custom", path: ["identity", "defaultLocale"], message: "The default language must be enabled." });
  if (value.ordering.onlineOrderingEnabled && !value.ordering.delivery.enabled && !value.ordering.pickup.enabled) context.addIssue({ code: "custom", path: ["ordering"], message: "Online ordering requires delivery or pickup." });
  if (value.ordering.onlineOrderingEnabled && !value.ordering.allowAsap && !value.ordering.allowScheduled) context.addIssue({ code: "custom", path: ["ordering"], message: "Online ordering requires ASAP or scheduled fulfilment." });
});
