import { notFound } from "next/navigation";

import { OrderTracking } from "@/components/storefront/order-tracking";
import { getDictionary, isLocale } from "@/lib/i18n";

export default async function OrderTrackingPage({
  params,
}: {
  params: Promise<{ locale: string; orderNumber: string }>;
}) {
  const { locale: localeParam, orderNumber } = await params;
  if (!isLocale(localeParam) || !/^FS-\d{8}-[A-F0-9]{6}$/.test(orderNumber)) {
    notFound();
  }

  return (
    <OrderTracking
      dictionary={getDictionary(localeParam)}
      locale={localeParam}
      orderNumber={orderNumber}
    />
  );
}
