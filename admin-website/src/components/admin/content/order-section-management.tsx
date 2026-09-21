"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type LocalizedText = { de: string; en: string };
export type OrderSectionPayload = {
  heading: LocalizedText; supportingText: LocalizedText; buttonLabel: LocalizedText;
  deliveryLabel: LocalizedText; pickupLabel: LocalizedText;
  backgroundImageUrl: string; backgroundColor: string; isVisible: boolean;
};
export type OrderSectionOperations = {
  delivery: { enabled: boolean; radiusKm: number; flatFeeCents: number; minimumOrderCents: number };
  pickup: { enabled: boolean };
};
export type AdminOrderSectionContent = {
  draft: OrderSectionPayload; published: OrderSectionPayload; hasUnpublishedChanges: boolean;
  publishedAt: string; publishedBy: { id: string; displayName: string };
  updatedAt: string; updatedBy: { id: string; displayName: string };
  revisions: Array<{ id: string; publishedAt: string; publishedBy: { id: string; displayName: string }; heading: LocalizedText }>;
};

function dateTime(value: string) { return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)); }
function money(cents: number) { return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100); }
function readableText(background: string) {
  const red = Number.parseInt(background.slice(1, 3), 16);
  const green = Number.parseInt(background.slice(3, 5), 16);
  const blue = Number.parseInt(background.slice(5, 7), 16);
  return (red * 299 + green * 587 + blue * 114) / 1000 > 150 ? "#171512" : "#ffffff";
}

export function OrderSectionManagement({ initialContent, initialOperations, initialError = "" }: { initialContent: AdminOrderSectionContent | null; initialOperations: OrderSectionOperations | null; initialError?: string }) {
  const router = useRouter();
  const [content, setContent] = useState(initialContent);
  const [operations, setOperations] = useState(initialOperations);
  const [draft, setDraft] = useState<OrderSectionPayload | null>(initialContent?.draft ?? null);
  const [savedSignature, setSavedSignature] = useState(() => JSON.stringify(initialContent?.draft ?? null));
  const [previewLocale, setPreviewLocale] = useState<"de" | "en">("de");
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [restoring, setRestoring] = useState<string | null>(null);
  const dirty = useMemo(() => draft ? JSON.stringify(draft) !== savedSignature : false, [draft, savedSignature]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty) event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function applyContent(next: AdminOrderSectionContent) { setContent(next); setDraft(next.draft); setSavedSignature(JSON.stringify(next.draft)); }
  async function readContent(response: Response) {
    if (response.status === 401) { router.replace("/login"); router.refresh(); return null; }
    const payload = (await response.json()) as { content?: AdminOrderSectionContent; error?: { message?: string } };
    if (!response.ok || !payload.content) throw new Error(payload.error?.message ?? "Order Section content could not be saved.");
    return payload.content;
  }

  async function refresh() {
    if (dirty && !window.confirm("Discard unsaved form changes and reload the saved draft?")) return;
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/order-section", { cache: "no-store" });
      if (response.status === 401) { router.replace("/login"); router.refresh(); return; }
      if (!response.ok) throw new Error("Order Section content could not be loaded.");
      const payload = (await response.json()) as { content: AdminOrderSectionContent; operations: OrderSectionOperations };
      applyContent(payload.content); setOperations(payload.operations);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : "Order Section content could not be loaded."); }
    finally { setLoading(false); }
  }

  async function saveDraft() {
    if (!draft) return;
    setSaving(true); setError("");
    try {
      const next = await readContent(await fetch("/api/order-section/draft", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(draft) }));
      if (next) applyContent(next);
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "Order Section draft could not be saved."); }
    finally { setSaving(false); }
  }

  async function publish() {
    if (!content || dirty || !content.hasUnpublishedChanges) return;
    setPublishing(true); setError("");
    try {
      const next = await readContent(await fetch("/api/order-section/publish", { method: "POST" }));
      if (next) applyContent(next);
    } catch (publishError) { setError(publishError instanceof Error ? publishError.message : "Order Section could not be published."); }
    finally { setPublishing(false); }
  }

  async function restore(revisionId: string) {
    if (dirty && !window.confirm("Discard unsaved changes and restore this revision into the draft?")) return;
    setRestoring(revisionId); setError("");
    try {
      const next = await readContent(await fetch(`/api/order-section/revisions/${encodeURIComponent(revisionId)}/restore`, { method: "POST" }));
      if (next) applyContent(next);
    } catch (restoreError) { setError(restoreError instanceof Error ? restoreError.message : "Revision could not be restored."); }
    finally { setRestoring(null); }
  }

  if (!content || !draft || !operations) return <section className="admin-card"><p className="admin-orders-error">{error || "Order Section is unavailable."}</p><button className="admin-secondary-button" onClick={() => void refresh()} type="button">Retry</button></section>;
  const local = (value: LocalizedText) => value[previewLocale] || value.de;
  const textColor = readableText(draft.backgroundColor);

  return <div className="admin-order-section-stack">
    <section className="admin-order-section-metrics">
      <article><span>Public Visibility</span><strong>{content.published.isVisible ? "Visible" : "Hidden"}</strong><small>Current published section</small></article>
      <article><span>Draft Status</span><strong>{dirty ? "Unsaved" : content.hasUnpublishedChanges ? "Saved" : "Current"}</strong><small>{content.hasUnpublishedChanges ? "Waiting to publish" : "Matches public content"}</small></article>
      <article><span>Delivery</span><strong>{operations.delivery.enabled ? `${operations.delivery.radiusKm} km` : "Off"}</strong><small>{operations.delivery.enabled ? `${money(operations.delivery.flatFeeCents)} flat fee` : "Disabled in settings"}</small></article>
      <article><span>Pickup</span><strong>{operations.pickup.enabled ? "Enabled" : "Disabled"}</strong><small>Controlled by General Settings</small></article>
    </section>

    <section className="admin-card">
      <div className="admin-orders-heading"><div><h2>Order Section Management</h2><p>Edit presentation content without duplicating operational restaurant settings.</p></div><div className="admin-heading-actions"><button className="admin-secondary-button" disabled={loading} onClick={() => void refresh()} type="button">{loading ? "Refreshing…" : "Refresh"}</button><button className="admin-secondary-button" disabled={saving || !dirty} onClick={() => void saveDraft()} type="button">{saving ? "Saving…" : "Save Draft"}</button><button className="admin-primary-button" disabled={publishing || dirty || !content.hasUnpublishedChanges} onClick={() => void publish()} type="button">{publishing ? "Publishing…" : "Publish"}</button></div></div>
      <div className={`admin-about-workflow ${dirty ? "unsaved" : content.hasUnpublishedChanges ? "pending" : "published"}`}><strong>{dirty ? "Unsaved form changes" : content.hasUnpublishedChanges ? "Draft saved — ready to publish" : "Published content is current"}</strong><span>{dirty ? "Save the draft before publishing." : `Last published ${dateTime(content.publishedAt)} by ${content.publishedBy.displayName}`}</span></div>
      {error ? <p className="admin-orders-error" role="alert">{error}</p> : null}
      <div className="admin-about-preview-toolbar"><strong>Draft Preview</strong><div><button className={previewLocale === "de" ? "active" : ""} onClick={() => setPreviewLocale("de")} type="button">DE</button><button className={previewLocale === "en" ? "active" : ""} onClick={() => setPreviewLocale("en")} type="button">EN</button></div></div>
      <div className="admin-order-section-preview" style={{ backgroundColor: draft.backgroundColor, backgroundImage: draft.backgroundImageUrl ? `linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.45)),url(${draft.backgroundImageUrl})` : undefined, color: draft.backgroundImageUrl ? "#fff" : textColor }}>
        <div><h3>{local(draft.heading)}</h3><p>{local(draft.supportingText)}</p><div className="admin-order-section-service-preview">{operations.delivery.enabled ? <span><strong>{local(draft.deliveryLabel)}</strong><small>{operations.delivery.radiusKm} km · {money(operations.delivery.flatFeeCents)}</small></span> : null}{operations.pickup.enabled ? <span><strong>{local(draft.pickupLabel)}</strong><small>Available</small></span> : null}</div></div><b>{local(draft.buttonLabel)} →</b>
      </div>
    </section>

    <section className="admin-card">
      <div className="admin-card-title-row"><div><h2>Content Draft</h2><p>Operational values below are read from General Settings and cannot be edited here.</p></div><label className="admin-form-check"><input checked={draft.isVisible} onChange={(event) => setDraft({ ...draft, isVisible: event.target.checked })} type="checkbox" />Section visible after publish</label></div>
      <div className="admin-form-grid admin-order-section-form">
        <label>German heading<input maxLength={180} onChange={(event) => setDraft({ ...draft, heading: { ...draft.heading, de: event.target.value } })} value={draft.heading.de} /></label>
        <label>English heading<input maxLength={180} onChange={(event) => setDraft({ ...draft, heading: { ...draft.heading, en: event.target.value } })} value={draft.heading.en} /></label>
        <label>German supporting text<textarea maxLength={1000} onChange={(event) => setDraft({ ...draft, supportingText: { ...draft.supportingText, de: event.target.value } })} value={draft.supportingText.de} /></label>
        <label>English supporting text<textarea maxLength={1000} onChange={(event) => setDraft({ ...draft, supportingText: { ...draft.supportingText, en: event.target.value } })} value={draft.supportingText.en} /></label>
        <label>German button label<input maxLength={80} onChange={(event) => setDraft({ ...draft, buttonLabel: { ...draft.buttonLabel, de: event.target.value } })} value={draft.buttonLabel.de} /></label>
        <label>English button label<input maxLength={80} onChange={(event) => setDraft({ ...draft, buttonLabel: { ...draft.buttonLabel, en: event.target.value } })} value={draft.buttonLabel.en} /></label>
        <label>German delivery label<input maxLength={80} onChange={(event) => setDraft({ ...draft, deliveryLabel: { ...draft.deliveryLabel, de: event.target.value } })} value={draft.deliveryLabel.de} /></label>
        <label>English delivery label<input maxLength={80} onChange={(event) => setDraft({ ...draft, deliveryLabel: { ...draft.deliveryLabel, en: event.target.value } })} value={draft.deliveryLabel.en} /></label>
        <label>German pickup label<input maxLength={80} onChange={(event) => setDraft({ ...draft, pickupLabel: { ...draft.pickupLabel, de: event.target.value } })} value={draft.pickupLabel.de} /></label>
        <label>English pickup label<input maxLength={80} onChange={(event) => setDraft({ ...draft, pickupLabel: { ...draft.pickupLabel, en: event.target.value } })} value={draft.pickupLabel.en} /></label>
        <label className="admin-form-wide">Optional background image URL<input onChange={(event) => setDraft({ ...draft, backgroundImageUrl: event.target.value })} placeholder="https://cdn.example.com/order-background.jpg" type="url" value={draft.backgroundImageUrl} /></label>
        <label>Background colour<span className="admin-color-field"><input aria-label="Choose Order Section background colour" onChange={(event) => setDraft({ ...draft, backgroundColor: event.target.value })} type="color" value={draft.backgroundColor} /><input onChange={(event) => setDraft({ ...draft, backgroundColor: event.target.value })} pattern="#[0-9a-fA-F]{6}" value={draft.backgroundColor} /></span></label>
      </div>
      <div className="admin-order-section-operations"><article><span>Delivery radius</span><strong>{operations.delivery.radiusKm} km</strong></article><article><span>Delivery fee</span><strong>{money(operations.delivery.flatFeeCents)}</strong></article><article><span>Minimum order</span><strong>{money(operations.delivery.minimumOrderCents)}</strong></article><article><span>Pickup</span><strong>{operations.pickup.enabled ? "Enabled" : "Disabled"}</strong></article></div>
      <div className="admin-modal-actions"><button className="admin-secondary-button" disabled={saving || !dirty} onClick={() => void saveDraft()} type="button">{saving ? "Saving…" : "Save Draft"}</button></div>
    </section>

    <section className="admin-card"><div className="admin-card-title-row"><div><h2>Revision History</h2><p>Restore a previous publication into the draft before republishing it.</p></div></div>{content.revisions.length ? <div className="admin-about-revisions">{content.revisions.map((revision) => <article key={revision.id}><div><strong>{revision.heading.en || revision.heading.de}</strong><span>Published {dateTime(revision.publishedAt)} by {revision.publishedBy.displayName}</span></div><button className="admin-secondary-button" disabled={restoring === revision.id} onClick={() => void restore(revision.id)} type="button">{restoring === revision.id ? "Restoring…" : "Restore to Draft"}</button></article>)}</div> : <div className="admin-orders-empty">Revision history will appear after the next publication.</div>}</section>
  </div>;
}
