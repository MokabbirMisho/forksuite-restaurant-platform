import "server-only";

import { z } from "zod";
import { withTenant } from "./tenant";

const localizedTextSchema = z.object({ de: z.string(), en: z.string() });
const aboutResponseSchema = z.object({
  eyebrow: localizedTextSchema,
  heading: localizedTextSchema,
  description: localizedTextSchema,
  mainImageUrl: z.string(),
  mainImageAlt: localizedTextSchema,
  secondaryImageUrl: z.string(),
  secondaryImageAlt: localizedTextSchema,
  highlights: z.array(z.object({ label: localizedTextSchema, value: localizedTextSchema })),
  layout: z.enum(["image-left", "image-right"]),
  isVisible: z.boolean(),
});

export type PublicAboutContent = z.infer<typeof aboutResponseSchema>;

const fallback: PublicAboutContent = {
  eyebrow: { de: "Unsere Geschichte", en: "Our story" },
  heading: { de: "Ein Nachbarschaftsrestaurant mit offenem Feuer im Herzen.", en: "A neighbourhood restaurant with an open-fire heart." },
  description: {
    de: "Wir kochen moderne Wohlfühlgerichte mit saisonalen Produkten und einer kleinen, sorgfältig zusammengestellten Karte.",
    en: "We cook modern comfort food with seasonal produce and a small, carefully considered menu.",
  },
  mainImageUrl: "", mainImageAlt: { de: "", en: "" },
  secondaryImageUrl: "", secondaryImageAlt: { de: "", en: "" },
  highlights: [
    { label: { de: "Gegründet", en: "Founded" }, value: { de: "2019", en: "2019" } },
    { label: { de: "Standort", en: "Location" }, value: { de: "Berlin", en: "Berlin" } },
  ],
  layout: "image-left", isVisible: true,
};

export async function getAboutData(): Promise<PublicAboutContent> {
  const backendUrl = process.env.BACKEND_API_URL ?? "http://127.0.0.1:4000";
  try {
    const response = await fetch(await withTenant(`${backendUrl}/api/v1/content/about`), { cache: "no-store" });
    if (!response.ok) return fallback;
    return aboutResponseSchema.parse(await response.json());
  } catch {
    return fallback;
  }
}
