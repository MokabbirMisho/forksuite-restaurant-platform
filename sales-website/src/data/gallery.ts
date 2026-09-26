import "server-only";

import { z } from "zod";
import { withTenant } from "./tenant";

const localizedTextSchema = z.object({ de: z.string(), en: z.string() });
const galleryResponseSchema = z.object({
  eyebrow: localizedTextSchema,
  heading: localizedTextSchema,
  description: localizedTextSchema,
  images: z.array(z.object({
    key: z.string(),
    imageUrl: z.string().url(),
    alt: localizedTextSchema,
    caption: localizedTextSchema,
  })),
  isVisible: z.boolean(),
});

export type PublicGalleryContent = z.infer<typeof galleryResponseSchema>;

const fallback: PublicGalleryContent = {
  eyebrow: { de: "Aus unserer Küche", en: "From our kitchen" },
  heading: { de: "Ein Blick hinter die Kulissen", en: "A look behind the scenes" },
  description: {
    de: "Frische Zutaten, ehrliches Handwerk und ein Ort zum Zusammenkommen.",
    en: "Fresh ingredients, honest craft, and a place to come together.",
  },
  images: [],
  isVisible: false,
};

export async function getGalleryData(): Promise<PublicGalleryContent> {
  const backendUrl = process.env.BACKEND_API_URL ?? "http://127.0.0.1:4000";
  try {
    const response = await fetch(await withTenant(`${backendUrl}/api/v1/content/gallery`), { cache: "no-store" });
    if (!response.ok) return fallback;
    return galleryResponseSchema.parse(await response.json());
  } catch {
    return fallback;
  }
}
