"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type OrderStatus =
  | "accepted"
  | "preparing"
  | "ready_for_pickup"
  | "out_for_delivery"
  | "picked_up"
  | "delivered"
  | "cancelled";

export type AdminOrder = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customer: { fullName: string; email: string; phone: string };
  fulfilment: {
    type: "delivery" | "pickup";
    timing: "asap" | "scheduled";
    scheduledFor: string | null;
    address: { street: string; postalCode: string; city: string; additionalInfo: string } | null;
  };
  items: { name: string; quantity: number; lineTotalCents: number; note: string }[];
  pricing: { currency: "EUR"; itemsSubtotalCents: number; deliveryFeeCents: number; totalCents: number };
  payment: { method: "cash" | "card" | "paypal"; status: string };
  allowedTransitions: OrderStatus[];
  createdAt: string;
};

const statusLabels: Record<OrderStatus, string> = {
  accepted: "Accepted",
  preparing: "Preparing",
  ready_for_pickup: "Ready for pickup",
  out_for_delivery: "Out for delivery",
  picked_up: "Picked up",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function money(cents: number) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);
}

function orderTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function OrdersManagement({ initialOrders, initialError = "" }: { initialOrders: AdminOrder[]; initialError?: string }) {
  const router = useRouter();
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"new" | "all">("new");
  const [updating, setUpdating] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/orders?limit=100", { cache: "no-store" });
      if (response.status === 401) {
        router.replace("/login");
        router.refresh();
        return;
      }
      if (!response.ok) throw new Error("Orders could not be loaded.");
      const payload = (await response.json()) as { orders: AdminOrder[] };
      setOrders(payload.orders);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Orders could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      const isNew = order.status === "accepted" || order.status === "preparing";
      if (view === "new" && !isNew) return false;
      if (!query) return true;
      return [order.orderNumber, order.customer.fullName, order.customer.email, order.customer.phone]
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [orders, search, view]);

  const metrics = useMemo(() => ({
    accepted: orders.filter((order) => order.status === "accepted").length,
    preparing: orders.filter((order) => order.status === "preparing").length,
    ready: orders.filter((order) => order.status === "ready_for_pickup" || order.status === "out_for_delivery").length,
    revenue: orders.filter((order) => order.status !== "cancelled").reduce((sum, order) => sum + order.pricing.totalCents, 0),
  }), [orders]);

  async function updateStatus(order: AdminOrder, status: OrderStatus) {
    setUpdating(order.orderNumber);
    setError("");
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(order.orderNumber)}/status`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const payload = (await response.json()) as { order?: AdminOrder; error?: { message?: string } };
      if (!response.ok || !payload.order) throw new Error(payload.error?.message ?? "Status could not be updated.");
      setOrders((current) => current.map((item) => item.orderNumber === order.orderNumber ? payload.order! : item));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Status could not be updated.");
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div className="admin-orders-stack">
      <section className="admin-order-metrics">
        <article><span>New Orders</span><strong>{metrics.accepted}</strong><small>Automatically accepted</small></article>
        <article><span>Preparing</span><strong>{metrics.preparing}</strong><small>Currently in the kitchen</small></article>
        <article><span>Ready</span><strong>{metrics.ready}</strong><small>Pickup or delivery</small></article>
        <article><span>Order Value</span><strong>{money(metrics.revenue)}</strong><small>Latest 100 orders</small></article>
      </section>

      <section className="admin-card admin-orders-card">
        <div className="admin-orders-heading">
          <div><h2>Order Management</h2><p>Review incoming orders and move them through fulfilment.</p></div>
          <button className="admin-secondary-button" disabled={loading} onClick={() => void loadOrders()} type="button">Refresh</button>
        </div>
        <div className="admin-orders-toolbar">
          <div className="admin-order-tabs" role="tablist" aria-label="Order views">
            <button aria-selected={view === "new"} className={view === "new" ? "active" : ""} onClick={() => setView("new")} role="tab" type="button">New Orders</button>
            <button aria-selected={view === "all"} className={view === "all" ? "active" : ""} onClick={() => setView("all")} role="tab" type="button">All Orders</button>
          </div>
          <input aria-label="Search orders" onChange={(event) => setSearch(event.target.value)} placeholder="Search orders..." type="search" value={search} />
        </div>

        {error ? <p className="admin-orders-error" role="alert">{error}</p> : null}
        {loading ? <div className="admin-orders-empty">Loading orders…</div> : null}
        {!loading && visibleOrders.length === 0 ? <div className="admin-orders-empty">No matching orders found.</div> : null}
        {!loading && visibleOrders.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table admin-orders-table">
              <thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Date & Time</th><th>Fulfilment</th><th>Status</th></tr></thead>
              <tbody>
                {visibleOrders.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.orderNumber}</strong><small>{order.payment.method.toUpperCase()} · {order.payment.status}</small></td>
                    <td><span>{order.customer.fullName}</span><small>{order.customer.phone}</small><small>{order.customer.email}</small></td>
                    <td>{order.items.slice(0, 2).map((item) => <span key={`${order.id}-${item.name}`}>{item.quantity}× {item.name}</span>)}{order.items.length > 2 ? <small>+{order.items.length - 2} more items</small> : null}</td>
                    <td><strong>{money(order.pricing.totalCents)}</strong><small>Delivery: {money(order.pricing.deliveryFeeCents)}</small></td>
                    <td><span>{orderTime(order.createdAt)}</span><small>{order.fulfilment.timing === "asap" ? "As soon as possible" : "Scheduled"}</small></td>
                    <td><span className="admin-fulfilment-pill">{order.fulfilment.type}</span>{order.fulfilment.address ? <small>{order.fulfilment.address.postalCode} {order.fulfilment.address.city}</small> : null}</td>
                    <td>
                      <span className={`admin-status-pill admin-status-${order.status}`}>{statusLabels[order.status]}</span>
                      {order.allowedTransitions.length ? (
                        <select
                          aria-label={`Update ${order.orderNumber} status`}
                          disabled={updating === order.orderNumber}
                          onChange={(event) => { if (event.target.value) void updateStatus(order, event.target.value as OrderStatus); }}
                          value=""
                        >
                          <option value="">{updating === order.orderNumber ? "Updating…" : "Change status"}</option>
                          {order.allowedTransitions.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
                        </select>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}
