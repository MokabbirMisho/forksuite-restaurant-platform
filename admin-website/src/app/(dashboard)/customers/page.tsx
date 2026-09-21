import { cookies } from "next/headers";

import {
  CustomersManagement,
  type AdminCustomer,
  type CustomerMetrics,
} from "@/components/admin/customers/customers-management";
import { backendUrl } from "@/lib/backend";

const emptyMetrics: CustomerMetrics = {
  totalCustomers: 0,
  returningCustomers: 0,
  totalOrders: 0,
  totalSpentCents: 0,
  averageCustomerValueCents: 0,
};

export default async function CustomersPage() {
  let customers: AdminCustomer[] = [];
  let metrics = emptyMetrics;
  let error = "";
  try {
    const response = await fetch(backendUrl("/api/v1/admin/customers?limit=100"), {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Customers could not be loaded.");
    const payload = (await response.json()) as { customers: AdminCustomer[]; metrics: CustomerMetrics };
    customers = payload.customers;
    metrics = payload.metrics;
  } catch {
    error = "Customers could not be loaded. Use Refresh to try again.";
  }
  return <CustomersManagement initialCustomers={customers} initialError={error} initialMetrics={metrics} />;
}
