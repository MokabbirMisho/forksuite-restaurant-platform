import { cookies } from "next/headers";
import Link from "next/link";

import type { AdminOrder } from "@/components/admin/orders/orders-management";
import { backendUrl } from "@/lib/backend";

type DashboardData = {
  generatedAt: string;
  timeZone: string;
  today: { orders: number; revenueCents: number; activeOrders: number; completedOrders: number; uniqueCustomers: number };
  month: { orders: number; revenueCents: number; uniqueCustomers: number; averageOrderValueCents: number };
  lastSevenDays: { date: string; orders: number; revenueCents: number }[];
  currentOrders: AdminOrder[];
};

const statusLabels: Record<string, string> = {
  accepted: "Accepted",
  preparing: "Preparing",
  ready_for_pickup: "Ready for pickup",
  out_for_delivery: "Out for delivery",
};

function money(cents: number) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);
}

function dayLabel(date: string) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}

async function loadDashboard(): Promise<DashboardData | null> {
  try {
    const response = await fetch(backendUrl("/api/v1/admin/dashboard"), {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    });
    if (!response.ok) return null;
    return (await response.json()) as DashboardData;
  } catch {
    return null;
  }
}

export default async function AdminDashboardPage() {
  const dashboard = await loadDashboard();
  if (!dashboard) {
    return (
      <section className="admin-card admin-dashboard-error">
        <h2>Dashboard unavailable</h2>
        <p>Live restaurant statistics could not be loaded. Please refresh the page.</p>
      </section>
    );
  }

  const maxOrders = Math.max(1, ...dashboard.lastSevenDays.map((day) => day.orders));
  const maxRevenue = Math.max(1, ...dashboard.lastSevenDays.map((day) => day.revenueCents));
  const revenuePoints = dashboard.lastSevenDays.map((day, index) => {
    const x = dashboard.lastSevenDays.length === 1 ? 0 : (index / (dashboard.lastSevenDays.length - 1)) * 700;
    const y = 200 - (day.revenueCents / maxRevenue) * 180;
    return `${x},${y}`;
  }).join(" ");

  return (
    <div className="admin-dashboard-stack">
      <section className="admin-card">
        <div className="admin-card-title-row">
          <div><h2>Dashboard Overview</h2><p className="admin-card-intro">Live restaurant performance in {dashboard.timeZone}.</p></div>
          <small className="admin-live-badge">Live data</small>
        </div>
        <div className="admin-stat-grid">
          <article className="admin-stat-card"><span>Today&apos;s Orders</span><strong>{dashboard.today.orders}</strong><small>{dashboard.today.uniqueCustomers} unique customers</small></article>
          <article className="admin-stat-card"><span>Today&apos;s Revenue</span><strong>{money(dashboard.today.revenueCents)}</strong><small>Cancelled orders excluded</small></article>
          <article className="admin-stat-card"><span>Active Orders</span><strong>{dashboard.today.activeOrders}</strong><small>Currently being fulfilled</small></article>
          <article className="admin-stat-card"><span>Completed Today</span><strong>{dashboard.today.completedOrders}</strong><small>Delivered or picked up</small></article>
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card-title-row"><h2>Current Orders</h2><Link className="admin-dashboard-link" href="/orders">View All Orders →</Link></div>
        {dashboard.currentOrders.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Fulfilment</th><th>Status</th></tr></thead>
              <tbody>{dashboard.currentOrders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.orderNumber}</strong></td>
                  <td><span>{order.customer.fullName}</span><small>{order.customer.email}</small></td>
                  <td>{order.items.slice(0, 2).map((item) => <span key={`${order.id}-${item.name}`}>{item.quantity}× {item.name}</span>)}</td>
                  <td><strong>{money(order.pricing.totalCents)}</strong></td>
                  <td><span className="admin-fulfilment-pill">{order.fulfilment.type}</span></td>
                  <td><span className={`admin-status-pill admin-status-${order.status}`}>{statusLabels[order.status] ?? order.status}</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <div className="admin-orders-empty">There are no active orders.</div>}
      </section>

      <section className="admin-card">
        <div className="admin-card-title-row"><h2>Last 7 Days</h2><span className="admin-report-period">Restaurant local time</span></div>
        <div className="admin-chart-grid">
          <article className="admin-chart-card">
            <h3>Orders by Day</h3>
            <div className="admin-bar-chart" aria-label="Orders by day chart">
              {dashboard.lastSevenDays.map((day) => <span key={day.date} title={`${day.orders} orders`} style={{ height: `${Math.max(2, (day.orders / maxOrders) * 100)}%` }} />)}
            </div>
            <div className="admin-chart-labels">{dashboard.lastSevenDays.map((day) => <span key={day.date}>{dayLabel(day.date)}</span>)}</div>
          </article>
          <article className="admin-chart-card">
            <h3>Revenue by Day</h3>
            <svg aria-label="Revenue by day chart" className="admin-line-chart" role="img" viewBox="0 0 700 210"><polyline points={revenuePoints} /></svg>
            <div className="admin-chart-labels">{dashboard.lastSevenDays.map((day) => <span key={day.date}>{dayLabel(day.date)}</span>)}</div>
          </article>
        </div>
      </section>

      <section className="admin-card">
        <h2>Current Month</h2>
        <div className="admin-summary-grid">
          <article><span>Monthly Orders</span><strong>{dashboard.month.orders}</strong><small>All order attempts</small></article>
          <article><span>Monthly Revenue</span><strong>{money(dashboard.month.revenueCents)}</strong><small>Cancelled orders excluded</small></article>
          <article><span>Unique Customers</span><strong>{dashboard.month.uniqueCustomers}</strong><small>Based on customer email</small></article>
          <article><span>Average Order Value</span><strong>{money(dashboard.month.averageOrderValueCents)}</strong><small>Across monthly orders</small></article>
        </div>
      </section>
    </div>
  );
}
