import "server-only";

import { z } from "zod";
import { withTenant } from "./tenant";

const localizedTextSchema = z.object({ de: z.string(), en: z.string() });
const sliderResponseSchema = z.object({
  isEnabled: z.boolean(),
  slides: z.array(z.object({
    id: z.string(),
    title: localizedTextSchema,
    subtitle: localizedTextSchema,
    buttonLabel: localizedTextSchema,
    buttonUrl: z.string(),
    desktopImageUrl: z.string(),
    mobileImageUrl: z.string(),
    textPosition: z.enum(["left", "center", "right"]),
    overlayOpacity: z.number().int().min(0).max(90),
  })),
});

export type PublicSliderData = z.infer<typeof sliderResponseSchema>;
export type PublicSlide = PublicSliderData["slides"][number];

export async function getSliderData(): Promise<PublicSliderData> {
  const backendUrl = process.env.BACKEND_API_URL ?? "http://127.0.0.1:4000";
  try {
    const response = await fetch(await withTenant(`${backendUrl}/api/v1/content/slider`), { cache: "no-store" });
    if (!response.ok) return { isEnabled: false, slides: [] };
    return sliderResponseSchema.parse(await response.json());
  } catch {
    return { isEnabled: false, slides: [] };
  }
}
