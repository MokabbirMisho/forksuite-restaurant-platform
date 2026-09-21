import { cookies } from "next/headers";

import { OrderSectionManagement, type AdminOrderSectionContent, type OrderSectionOperations } from "@/components/admin/content/order-section-management";
import { backendUrl } from "@/lib/backend";

export default async function OrderSectionPage() {
  let content: AdminOrderSectionContent | null = null;
  let operations: OrderSectionOperations | null = null;
  let error = "";
  try {
    const response = await fetch(backendUrl("/api/v1/admin/content/order-section"), {
      headers: { cookie: (await cookies()).toString() }, cache: "no-store",
    });
    if (!response.ok) throw new Error();
    const payload = (await response.json()) as { content: AdminOrderSectionContent; operations: OrderSectionOperations };
    content = payload.content; operations = payload.operations;
  } catch { error = "Order Section content could not be loaded. Refresh the page to try again."; }
  return <OrderSectionManagement initialContent={content} initialError={error} initialOperations={operations} />;
}
