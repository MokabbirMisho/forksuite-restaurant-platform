import { notFound } from "next/navigation";

import { CheckoutExperience } from "@/components/storefront/checkout-experience";
import { getDictionary, isLocale } from "@/lib/i18n";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();

  return <CheckoutExperience dictionary={getDictionary(localeParam)} locale={localeParam} />;
}
