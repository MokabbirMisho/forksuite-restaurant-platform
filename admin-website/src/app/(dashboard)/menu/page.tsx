import { cookies } from "next/headers";

import { MenuManagement, type AdminCategory, type AdminProduct } from "@/components/admin/menu/menu-management";
import { backendUrl } from "@/lib/backend";

export default async function MenuPage() {
  let categories: AdminCategory[] = [];
  let products: AdminProduct[] = [];
  let error = "";
  try {
    const response = await fetch(backendUrl("/api/v1/admin/menu"), {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    });
    if (!response.ok) throw new Error();
    const payload = (await response.json()) as { categories: AdminCategory[]; products: AdminProduct[] };
    categories = payload.categories;
    products = payload.products;
  } catch { error = "Menu data could not be loaded. Refresh the page to try again."; }
  return <MenuManagement initialCategories={categories} initialError={error} initialProducts={products} />;
}
