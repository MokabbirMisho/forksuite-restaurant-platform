import { z } from "zod";

const localized = (max: number) => z.object({
  de: z.string().trim().min(1).max(max),
  en: z.string().trim().max(max).default(""),
}).strict();

const time = z.union([z.literal(""), z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/)]);
const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;

export const adminContactSettingsSchema = z.object({
  contact: z.object({
    email: z.union([z.literal(""), z.email().max(254)]),
    phone: z.string().trim().max(40),
    street: z.string().trim().min(1).max(160),
    postalCode: z.string().trim().min(1).max(20),
    city: z.string().trim().min(1).max(100),
    countryCode: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/),
  }).strict(),
  location: z.object({
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
  }).strict().superRefine((value, context) => {
    if ((value.latitude === null) !== (value.longitude === null)) context.addIssue({ code: "custom", message: "Latitude and longitude must both be set or both be empty." });
  }),
  openingHours: z.array(z.object({
    day: z.enum(days), isClosed: z.boolean(), opensAt: time, closesAt: time,
  }).strict().superRefine((value, context) => {
    if (!value.isClosed && (!value.opensAt || !value.closesAt)) context.addIssue({ code: "custom", message: "Open days require opening and closing times." });
    if (!value.isClosed && value.opensAt === value.closesAt) context.addIssue({ code: "custom", message: "Opening and closing times must differ." });
  })).length(7).superRefine((value, context) => {
    if (new Set(value.map((item) => item.day)).size !== 7) context.addIssue({ code: "custom", message: "Each weekday must appear exactly once." });
  }),
  content: z.object({
    eyebrow: localized(80), heading: localized(180), description: localized(600), isVisible: z.boolean(), showMap: z.boolean(), mapZoom: z.number().int().min(10).max(18),
  }).strict(),
}).strict();
