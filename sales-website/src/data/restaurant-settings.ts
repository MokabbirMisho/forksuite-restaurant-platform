import "server-only";
import { z } from "zod";
import { withTenant } from "./tenant";

const localized = z.object({ de: z.string(), en: z.string() });
const schema = z.object({
  name: z.string(), logoUrl: z.string(), tagline: localized, defaultLocale: z.enum(["de","en"]), enabledLocales: z.array(z.enum(["de","en"])), currency: z.literal("EUR"),
  ordering: z.object({ onlineOrderingEnabled: z.boolean(), delivery: z.object({ enabled: z.boolean(), radiusKm: z.number(), flatFeeCents: z.number().int(), minimumOrderCents: z.number().int() }), pickup: z.object({ enabled: z.boolean() }), allowAsap: z.boolean(), allowScheduled: z.boolean() }),
  payments: z.object({ cashEnabled: z.boolean(), cardEnabled: z.boolean(), paypalEnabled: z.boolean() }),
  theme: z.object({ primaryColor: z.string(), accentColor: z.string(), inkColor: z.string(), backgroundColor: z.string() }),
});
export type PublicRestaurantSettings = z.infer<typeof schema>;
const fallback: PublicRestaurantSettings = { name: "Ember & Oak", logoUrl: "", tagline: { de: "Ehrliches Essen, direkt aus unserer offenen Küche.", en: "Honest food, straight from our open kitchen." }, defaultLocale: "de", enabledLocales: ["de","en"], currency: "EUR", ordering: { onlineOrderingEnabled: true, delivery: { enabled: true, radiusKm: 5, flatFeeCents: 300, minimumOrderCents: 2000 }, pickup: { enabled: true }, allowAsap: true, allowScheduled: true }, payments: { cashEnabled: true, cardEnabled: false, paypalEnabled: false }, theme: { primaryColor: "#e85d32", accentColor: "#f2b84b", inkColor: "#171512", backgroundColor: "#f7f3ea" } };

export async function getRestaurantSettings(): Promise<PublicRestaurantSettings> {
  const backendUrl = process.env.BACKEND_API_URL ?? "http://127.0.0.1:4000";
  try { const response = await fetch(await withTenant(`${backendUrl}/api/v1/restaurant-settings`), { cache: "no-store" }); if (!response.ok) return fallback; return schema.parse(await response.json()); } catch { return fallback; }
}
