import "server-only";

import { z } from "zod";
import { withTenant } from "./tenant";

const localizedTextSchema = z.object({ de: z.string(), en: z.string() });
const productOptionSchema = z.object({
  key: z.string(),
  name: localizedTextSchema,
  priceDeltaCents: z.number().int().nonnegative(),
});
const menuResponseSchema = z.object({
  restaurantName: z.string(),
  categories: z.array(z.object({ id: z.string(), name: localizedTextSchema })),
  products: z.array(z.object({
    id: z.string(),
    categoryId: z.string(),
    name: localizedTextSchema,
    description: localizedTextSchema,
    priceCents: z.number().int().nonnegative(),
    badges: z.array(localizedTextSchema),
    tone: z.enum(["ember", "olive", "sand", "ink"]),
    imageUrl: z.string(),
    available: z.boolean(),
    sizes: z.array(productOptionSchema),
    extras: z.array(productOptionSchema),
  })),
});

export type MenuData = z.infer<typeof menuResponseSchema>;
export type MenuCategory = MenuData["categories"][number];

export async function getMenuData(): Promise<MenuData> {
  const backendUrl = process.env.BACKEND_API_URL ?? "http://127.0.0.1:4000";
  const response = await fetch(await withTenant(`${backendUrl}/api/v1/menu`), { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`ForkSuite backend returned ${response.status} for the menu.`);
  }

  return menuResponseSchema.parse(await response.json());
}
