import { cookies } from "next/headers";

import { OrdersManagement, type AdminOrder } from "@/components/admin/orders/orders-management";
import { backendUrl } from "@/lib/backend";

export default async function OrdersPage() {
  let orders: AdminOrder[] = [];
  let error = "";
  try {
    const response = await fetch(backendUrl("/api/v1/admin/orders?limit=100"), {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Orders could not be loaded.");
    const payload = (await response.json()) as { orders: AdminOrder[] };
    orders = payload.orders;
  } catch {
    error = "Orders could not be loaded. Use Refresh to try again.";
  }
  return <OrdersManagement initialError={error} initialOrders={orders} />;
}
