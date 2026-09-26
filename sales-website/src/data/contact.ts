import "server-only";
import { z } from "zod";
import { withTenant } from "./tenant";

const localized = z.object({ de: z.string(), en: z.string() });
const day = z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]);
const schema = z.object({
  restaurantName: z.string(),
  contact: z.object({ email: z.string(), phone: z.string(), street: z.string(), postalCode: z.string(), city: z.string(), countryCode: z.string() }),
  location: z.object({ latitude: z.number().nullable(), longitude: z.number().nullable() }),
  openingHours: z.array(z.object({ day, isClosed: z.boolean(), opensAt: z.string(), closesAt: z.string() })),
  content: z.object({ eyebrow: localized, heading: localized, description: localized, isVisible: z.boolean(), showMap: z.boolean(), mapZoom: z.number().int() }),
});
export type PublicContactSettings = z.infer<typeof schema>;
const fallback: PublicContactSettings = { restaurantName: "Ember & Oak", contact: { email: "hello@emberandoak.example", phone: "+49 30 555 0182", street: "Kastanienallee 42", postalCode: "10119", city: "Berlin", countryCode: "DE" }, location: { latitude: null, longitude: null }, openingHours: [], content: { eyebrow: { de: "Kontakt", en: "Contact" }, heading: { de: "Besuchen Sie uns", en: "Come visit us" }, description: { de: "Wir freuen uns auf Ihren Besuch.", en: "We look forward to welcoming you." }, isVisible: true, showMap: false, mapZoom: 15 } };

export async function getContactData(): Promise<PublicContactSettings> {
  const backendUrl = process.env.BACKEND_API_URL ?? "http://127.0.0.1:4000";
  try { const response = await fetch(await withTenant(`${backendUrl}/api/v1/contact`), { cache: "no-store" }); if (!response.ok) return fallback; return schema.parse(await response.json()); } catch { return fallback; }
}
