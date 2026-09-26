import "server-only";

import { z } from "zod";
import { withTenant } from "./tenant";

const newsTickerResponseSchema = z.object({
  messages: z.array(z.object({
    id: z.string(),
    message: z.object({ de: z.string(), en: z.string() }),
    linkUrl: z.string(),
    backgroundColor: z.string().regex(/^#[0-9a-f]{6}$/i),
    textColor: z.string().regex(/^#[0-9a-f]{6}$/i),
  })),
});

export type PublicNewsTickerMessage = z.infer<typeof newsTickerResponseSchema>["messages"][number];

export async function getNewsTickerData(): Promise<PublicNewsTickerMessage[]> {
  const backendUrl = process.env.BACKEND_API_URL ?? "http://127.0.0.1:4000";
  try {
    const response = await fetch(await withTenant(`${backendUrl}/api/v1/content/news-ticker`), { cache: "no-store" });
    if (!response.ok) return [];
    return newsTickerResponseSchema.parse(await response.json()).messages;
  } catch {
    // Optional website content must not take ordering pages offline when unavailable.
    return [];
  }
}
