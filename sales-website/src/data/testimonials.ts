import "server-only";
import { z } from "zod";
import { withTenant } from "./tenant";

const localized = z.object({ de: z.string(), en: z.string() });
const responseSchema = z.object({
  eyebrow: localized, heading: localized, description: localized,
  testimonials: z.array(z.object({ key: z.string(), customerName: z.string(), customerDetail: localized, quote: localized, avatarUrl: z.string(), rating: z.number().int().min(1).max(5) })),
  isVisible: z.boolean(),
});
export type PublicTestimonialsContent = z.infer<typeof responseSchema>;

const fallback: PublicTestimonialsContent = { eyebrow: { de: "Stimmen unserer Gäste", en: "Guest stories" }, heading: { de: "Gerne wieder.", en: "Worth coming back for." }, description: { de: "Was unsere Gäste sagen.", en: "What our guests say." }, testimonials: [], isVisible: false };

export async function getTestimonialsData(): Promise<PublicTestimonialsContent> {
  const backendUrl = process.env.BACKEND_API_URL ?? "http://127.0.0.1:4000";
  try { const response = await fetch(await withTenant(`${backendUrl}/api/v1/content/testimonials`), { cache: "no-store" }); if (!response.ok) return fallback; return responseSchema.parse(await response.json()); } catch { return fallback; }
}
