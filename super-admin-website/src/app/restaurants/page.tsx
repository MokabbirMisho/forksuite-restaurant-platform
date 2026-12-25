"use client";

import { FormEvent, useEffect, useState } from "react";
import "./restaurants.css";

type Restaurant = { id: string; name: string; slug: string; city: string; status: string; onboardingStep: number; email: string; phone: string; address: { street: string; postalCode: string; city: string; countryCode: string }; registeredAt: string; admin: { email: string; displayName: string; isActive: boolean } | null; subscription: { planKey: string; status: string; startedAt: string | null; trialEndsAt: string | null; renewsAt: string | null; monthlyPriceCents: number } | null };
type Mode = "create" | "admin" | "edit";

export default function RestaurantsPage() {
  const [rows, setRows] = useState<Restaurant[]>([]);
  const [mode, setMode] = useState<Mode | null>(null);
  const [selected, setSelected] = useState<Restaurant | null>(null);
  const [details, setDetails] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const response = await fetch("/api/v1/platform/restaurants", { credentials: "include" });
    if (response.ok) {
      const nextRows = (await response.json()).restaurants as Restaurant[];
      setRows(nextRows);
      setDetails((current) => current ? nextRows.find((row) => row.id === current.id) ?? null : null);
    }
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  function open(next: Mode, row?: Restaurant) {
    setSelected(row ?? null);
    setError("");
    setMode(next);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError("");
    const data = new FormData(event.currentTarget);
    let endpoint = "/api/v1/platform/restaurants";
    let body: Record<string, unknown>;
    if (mode === "admin") {
      endpoint = "/api/v1/platform/restaurant-admins";
      body = { restaurantId: selected?.id, email: data.get("email"), displayName: data.get("displayName"), password: data.get("password") };
    } else if (mode === "edit") {
      endpoint = `/api/v1/platform/restaurants/${selected?.id}`;
      body = { name: data.get("name"), email: data.get("email"), city: data.get("city") };
    } else {
      body = { name: data.get("name"), slug: data.get("slug"), email: data.get("email"), city: data.get("city"), planKey: data.get("planKey"), trialDays: Number(data.get("trialDays")) };
    }
    const response = await fetch(endpoint, { method: mode === "edit" ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(body) });
    if (!response.ok) { setError("Could not save changes."); setSaving(false); return; }
    setMode(null); setSaving(false); await load();
  }

  async function changeStatus(row: Restaurant, status: string) {
    await fetch(`/api/v1/platform/restaurants/${row.id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ status }) });
    await load();
  }

  return <main className="restaurants-page">
    <header><div><p>Control Center / Restaurants</p><h1>Restaurants</h1><span>Manage client accounts, onboarding, and owner access.</span></div><button onClick={() => open("create")}>＋ Add restaurant</button></header>
    {details ? <section className="restaurant-details">
      <button className="back-link" type="button" onClick={() => setDetails(null)}>← Back to restaurants</button>
      <div className="details-hero"><div><p className="details-eyebrow">Restaurant profile</p><h2>{details.name}</h2><span className="details-slug">/{details.slug}</span></div><span className={`detail-status ${details.status}`}>{details.status}</span></div>
      <div className="details-grid"><div className="detail-stat"><span>Full address</span><strong>{details.address.street || "Not configured"}</strong><small>{details.address.postalCode} {details.address.city}</small></div><div className="detail-stat"><span>Restaurant admin</span><strong>{details.admin?.displayName || "Not assigned"}</strong><small>{details.admin?.email || "Create an owner account"}</small></div><div className="detail-stat"><span>Registered</span><strong>{formatDate(details.registeredAt)}</strong><small>{details.email || details.phone || "No contact details"}</small></div><div className="detail-stat"><span>Subscription</span><strong>{details.subscription?.planKey || "Not assigned"}</strong><small>{details.subscription?.status || "No subscription"}</small></div><div className="detail-stat"><span>Expiry / renewal</span><strong>{formatDate(details.subscription?.trialEndsAt || details.subscription?.renewsAt)}</strong><small>{details.subscription?.trialEndsAt ? "Trial ends" : "Next renewal"}</small></div><div className="detail-stat"><span>Onboarding</span><strong>{details.onboardingStep}/7 complete</strong><small>{details.status}</small></div></div>
      <div className="details-actions"><button className="primary-action" type="button" onClick={() => open("edit", details)}>Edit restaurant</button><button className="secondary-action" type="button" onClick={() => open("admin", details)}>＋ Create admin</button><label className="status-control">Status<select className={`status-select ${details.status}`} value={details.status} onChange={(event) => void changeStatus(details, event.target.value)}><option value="onboarding">Onboarding</option><option value="active">Active</option><option value="suspended">Suspended</option><option value="archived">Archived</option></select></label></div>
    </section> : <section className="restaurant-panel">{loading ? <p className="empty">Loading restaurants…</p> : <table><thead><tr><th>Restaurant</th><th>City</th><th>Plan</th><th>Status</th><th>Onboarding</th><th>Subscription expiry</th></tr></thead><tbody>{rows.length === 0 ? <tr><td colSpan={6} className="empty">No restaurants yet. Add your first client.</td></tr> : rows.map((row) => <tr className="restaurant-row" key={row.id} onClick={() => setDetails(row)}><td><strong>{row.name}</strong><small>{row.slug}</small></td><td>{row.city || "—"}</td><td>{row.subscription?.planKey || "—"}</td><td><select className={`status-select ${row.status}`} value={row.status} onClick={(event) => event.stopPropagation()} onChange={(event) => void changeStatus(row, event.target.value)}><option value="onboarding">Onboarding</option><option value="active">Active</option><option value="suspended">Suspended</option><option value="archived">Archived</option></select></td><td>{row.onboardingStep}/7 complete</td><td>{formatDate(row.subscription?.trialEndsAt || row.subscription?.renewsAt)}</td></tr>)}</tbody></table>}</section>}
    {mode && <div className="modal-backdrop"><form className="modal" onSubmit={submit}><div className="modal-head"><div><h2>{mode === "admin" ? "Create restaurant admin" : mode === "edit" ? "Edit restaurant" : "Add restaurant"}</h2><p>{selected?.name ?? "Create a client account and start onboarding."}</p></div><button type="button" className="close" onClick={() => setMode(null)}>×</button></div>{mode === "admin" ? <><label>Owner name<input name="displayName" required placeholder="Restaurant Owner" /></label><label>Owner email<input name="email" type="email" required placeholder="owner@restaurant.de" /></label><label>Temporary password<input name="password" type="password" required minLength={8} placeholder="At least 8 characters" /></label></> : <><label>Restaurant name<input name="name" required defaultValue={selected?.name ?? ""} placeholder="Sakura House" /></label>{mode === "create" && <label>Website slug<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="sakura-house" /></label>}<label>Contact email<input name="email" type="email" defaultValue="" placeholder="hello@restaurant.de" /></label><label>City<input name="city" defaultValue={selected?.city ?? ""} placeholder="Berlin" /></label>{mode === "create" && <div className="form-grid"><label>Plan<select name="planKey" defaultValue="starter"><option value="starter">Starter</option><option value="professional">Professional</option></select></label><label>Trial days<input name="trialDays" type="number" min="0" max="90" defaultValue="14" /></label></div>}</>}{error && <p className="form-error">{error}</p>}<button className="save" disabled={saving}>{saving ? "Saving…" : mode === "admin" ? "Create admin account" : mode === "edit" ? "Save changes" : "Create restaurant"}</button></form></div>}
  </main>;
}

function formatDate(value?: string | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}
