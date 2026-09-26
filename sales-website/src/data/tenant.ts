import "server-only";
import { cookies } from "next/headers";

export async function getTenantSlug() {
  return (await cookies()).get("forksuite_restaurant_slug")?.value ?? process.env.DEFAULT_RESTAURANT_SLUG ?? "ember-and-oak";
}

export async function withTenant(url: string) {
  const slug = await getTenantSlug();
  return `${url}${url.includes("?") ? "&" : "?"}restaurant=${encodeURIComponent(slug)}`;
}
