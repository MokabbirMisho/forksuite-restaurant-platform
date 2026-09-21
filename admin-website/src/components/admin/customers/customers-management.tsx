"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export type AdminCustomer = {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  orderCount: number;
  completedOrders: number;
  cancelledOrders: number;
  totalSpentCents: number;
  firstOrderAt: string;
  lastOrderAt: string;
  accountType: "guest";
};

export type CustomerMetrics = {
  totalCustomers: number;
  returningCustomers: number;
  totalOrders: number;
  totalSpentCents: number;
  averageCustomerValueCents: number;
};

type CustomerOrder = {
  orderNumber: string;
  status: string;
  fulfilmentType: "delivery" | "pickup";
  itemCount: number;
  totalCents: number;
  paymentMethod: string;
  createdAt: string;
};

type CustomerDetails = {
  customer: Pick<AdminCustomer, "id" | "fullName" | "email" | "phone" | "accountType">;
  orders: CustomerOrder[];
};

function money(cents: number) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);
}

function dateTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function statusLabel(value: string) {
  return value.split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

export function CustomersManagement({
  initialCustomers,
  initialMetrics,
  initialError = "",
}: {
  initialCustomers: AdminCustomer[];
  initialMetrics: CustomerMetrics;
  initialError?: string;
}) {
  const router = useRouter();
  const [customers, setCustomers] = useState(initialCustomers);
  const [metrics, setMetrics] = useState(initialMetrics);
  const [search, setSearch] = useState("");
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<CustomerDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState<string | null>(null);

  const visibleCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter((customer) => [customer.fullName, customer.email, customer.phone]
      .some((value) => value.toLowerCase().includes(query)));
  }, [customers, search]);

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/customers?limit=100", { cache: "no-store" });
      if (response.status === 401) {
        router.replace("/login");
        router.refresh();
        return;
      }
      if (!response.ok) throw new Error("Customers could not be loaded.");
      const payload = (await response.json()) as { customers: AdminCustomer[]; metrics: CustomerMetrics };
      setCustomers(payload.customers);
      setMetrics(payload.metrics);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Customers could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  async function viewCustomer(customer: AdminCustomer) {
    setDetailsLoading(customer.id);
    setError("");
    try {
      const response = await fetch(`/api/customers/${encodeURIComponent(customer.id)}`, { cache: "no-store" });
      if (response.status === 401) {
        router.replace("/login");
        router.refresh();
        return;
      }
      if (!response.ok) throw new Error("Customer order history could not be loaded.");
      setDetails((await response.json()) as CustomerDetails);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Customer order history could not be loaded.");
    } finally {
      setDetailsLoading(null);
    }
  }

  return (
    <div className="admin-customers-stack">
      <section className="admin-customer-metrics">
        <article><span>Total Customers</span><strong>{metrics.totalCustomers}</strong><small>Unique guest email addresses</small></article>
        <article><span>Returning Customers</span><strong>{metrics.returningCustomers}</strong><small>Customers with 2+ orders</small></article>
        <article><span>Total Orders</span><strong>{metrics.totalOrders}</strong><small>Across all guest customers</small></article>
        <article><span>Average Value</span><strong>{money(metrics.averageCustomerValueCents)}</strong><small>{money(metrics.totalSpentCents)} non-cancelled total</small></article>
      </section>

      <section className="admin-card admin-customers-card">
        <div className="admin-orders-heading">
          <div><h2>Customer Management</h2><p>Guest customer records are built automatically from checkout orders.</p></div>
          <button className="admin-secondary-button" disabled={loading} onClick={() => void refresh()} type="button">{loading ? "Refreshing…" : "Refresh"}</button>
        </div>
        <div className="admin-customer-note"><strong>V1 guest checkout</strong><span>Customer accounts and sign-in are planned for V2. No password or account data is stored here.</span></div>
        <div className="admin-customers-toolbar">
          <input aria-label="Search customers" onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or phone..." type="search" value={search} />
          <span>{visibleCustomers.length} customer{visibleCustomers.length === 1 ? "" : "s"}</span>
        </div>

        {error ? <p className="admin-orders-error" role="alert">{error}</p> : null}
        {!loading && visibleCustomers.length === 0 ? <div className="admin-orders-empty">No matching customers found.</div> : null}
        {visibleCustomers.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table admin-customers-table">
              <thead><tr><th>Customer</th><th>Contact</th><th>Orders</th><th>Total Spent</th><th>First Order</th><th>Last Order</th><th>Type</th><th>Action</th></tr></thead>
              <tbody>
                {visibleCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td><strong>{customer.fullName}</strong><small>{customer.completedOrders} completed · {customer.cancelledOrders} cancelled</small></td>
                    <td><span>{customer.email}</span><small>{customer.phone}</small></td>
                    <td><strong>{customer.orderCount}</strong></td>
                    <td><strong>{money(customer.totalSpentCents)}</strong></td>
                    <td><span>{dateTime(customer.firstOrderAt)}</span></td>
                    <td><span>{dateTime(customer.lastOrderAt)}</span></td>
                    <td><span className="admin-guest-badge">Guest</span></td>
                    <td><button className="admin-customer-view" disabled={detailsLoading === customer.id} onClick={() => void viewCustomer(customer)} type="button">{detailsLoading === customer.id ? "Loading…" : "View"}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {details ? (
        <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetails(null); }} role="presentation">
          <section aria-labelledby="customer-dialog-title" aria-modal="true" className="admin-modal admin-modal-wide" role="dialog">
            <header className="admin-modal-header">
              <div><h2 id="customer-dialog-title">{details.customer.fullName}</h2><p>Guest customer contact and latest 50 orders</p></div>
              <button aria-label="Close customer details" onClick={() => setDetails(null)} type="button">×</button>
            </header>
            <div className="admin-customer-detail-body">
              <div className="admin-customer-contact-grid">
                <article><span>Email</span><strong>{details.customer.email}</strong></article>
                <article><span>Phone</span><strong>{details.customer.phone}</strong></article>
                <article><span>Account type</span><strong>Guest checkout</strong></article>
              </div>
              <h3>Order History</h3>
              <div className="admin-table-wrap">
                <table className="admin-table admin-customer-history-table">
                  <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Fulfilment</th><th>Payment</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>{details.orders.map((order) => (
                    <tr key={order.orderNumber}>
                      <td><strong>{order.orderNumber}</strong></td>
                      <td>{dateTime(order.createdAt)}</td>
                      <td>{order.itemCount}</td>
                      <td><span className="admin-fulfilment-pill">{order.fulfilmentType}</span></td>
                      <td>{order.paymentMethod.toUpperCase()}</td>
                      <td><strong>{money(order.totalCents)}</strong></td>
                      <td><span className={`admin-status-pill admin-status-${order.status}`}>{statusLabel(order.status)}</span></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
