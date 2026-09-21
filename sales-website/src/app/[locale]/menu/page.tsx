import { notFound } from "next/navigation";
import { connection } from "next/server";

import { MenuExperience } from "@/components/storefront/menu-experience";
import { getMenuData } from "@/data/menu";
import { getDictionary, isLocale } from "@/lib/i18n";

export default async function MenuPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();

  // Menu availability and prices are operational data, so render them per request.
  await connection();
  const menu = await getMenuData();

  return (
    <MenuExperience
      categories={menu.categories}
      dictionary={getDictionary(localeParam)}
      locale={localeParam}
      products={menu.products}
      restaurantName={menu.restaurantName}
    />
  );
}
