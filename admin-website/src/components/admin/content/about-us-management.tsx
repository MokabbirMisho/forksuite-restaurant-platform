"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type LocalizedText = { de: string; en: string };
type AboutHighlight = { label: LocalizedText; value: LocalizedText };

export type AboutPayload = {
  eyebrow: LocalizedText;
  heading: LocalizedText;
  description: LocalizedText;
  mainImageUrl: string;
  mainImageAlt: LocalizedText;
  secondaryImageUrl: string;
  secondaryImageAlt: LocalizedText;
  highlights: AboutHighlight[];
  layout: "image-left" | "image-right";
  isVisible: boolean;
};

export type AdminAboutContent = {
  draft: AboutPayload;
  published: AboutPayload;
  hasUnpublishedChanges: boolean;
  publishedAt: string;
  publishedBy: { id: string; displayName: string };
  updatedAt: string;
  updatedBy: { id: string; displayName: string };
  revisions: Array<{ id: string; publishedAt: string; publishedBy: { id: string; displayName: string }; heading: LocalizedText }>;
};

function dateTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function AboutUsManagement({ initialContent, initialError = "" }: { initialContent: AdminAboutContent | null; initialError?: string }) {
  const router = useRouter();
  const [content, setContent] = useState(initialContent);
  const [draft, setDraft] = useState<AboutPayload | null>(initialContent?.draft ?? null);
  const [savedSignature, setSavedSignature] = useState(() => JSON.stringify(initialContent?.draft ?? null));
  const [previewLocale, setPreviewLocale] = useState<"de" | "en">("de");
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [restoring, setRestoring] = useState<string | null>(null);
  const dirty = useMemo(() => draft ? JSON.stringify(draft) !== savedSignature : false, [draft, savedSignature]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function applyContent(next: AdminAboutContent) {
    setContent(next);
    setDraft(next.draft);
    setSavedSignature(JSON.stringify(next.draft));
  }

  async function readResponse(response: Response) {
    if (response.status === 401) { router.replace("/login"); router.refresh(); return null; }
    const payload = (await response.json()) as { content?: AdminAboutContent; error?: { message?: string } };
    if (!response.ok || !payload.content) throw new Error(payload.error?.message ?? "About Us content could not be saved.");
    return payload.content;
  }

  async function refresh() {
    if (dirty && !window.confirm("Discard unsaved form changes and reload the saved draft?")) return;
    setLoading(true); setError("");
    try {
      const next = await readResponse(await fetch("/api/about-us", { cache: "no-store" }));
      if (next) applyContent(next);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : "About Us content could not be loaded."); }
    finally { setLoading(false); }
  }

  async function saveDraft() {
    if (!draft) return;
    setSaving(true); setError("");
    try {
      const next = await readResponse(await fetch("/api/about-us/draft", {
        method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(draft),
      }));
      if (next) applyContent(next);
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "About Us draft could not be saved."); }
    finally { setSaving(false); }
  }

  async function publish() {
    if (!content || dirty || !content.hasUnpublishedChanges) return;
    setPublishing(true); setError("");
    try {
      const next = await readResponse(await fetch("/api/about-us/publish", { method: "POST" }));
      if (next) applyContent(next);
    } catch (publishError) { setError(publishError instanceof Error ? publishError.message : "About Us content could not be published."); }
    finally { setPublishing(false); }
  }

  async function restore(revisionId: string) {
    if (dirty && !window.confirm("Discard unsaved form changes and restore this revision into the draft?")) return;
    setRestoring(revisionId); setError("");
    try {
      const next = await readResponse(await fetch(`/api/about-us/revisions/${encodeURIComponent(revisionId)}/restore`, { method: "POST" }));
      if (next) applyContent(next);
    } catch (restoreError) { setError(restoreError instanceof Error ? restoreError.message : "The revision could not be restored."); }
    finally { setRestoring(null); }
  }

  if (!content || !draft) {
    return <section className="admin-card"><p className="admin-orders-error" role="alert">{error || "About Us content is unavailable."}</p><button className="admin-secondary-button" onClick={() => void refresh()} type="button">Retry</button></section>;
  }

  const locale = previewLocale;
  return (
    <div className="admin-about-stack">
      <section className="admin-about-metrics">
        <article><span>Public Visibility</span><strong>{content.published.isVisible ? "Visible" : "Hidden"}</strong><small>Current published section</small></article>
        <article><span>Draft Status</span><strong>{dirty ? "Unsaved" : content.hasUnpublishedChanges ? "Saved" : "Current"}</strong><small>{content.hasUnpublishedChanges ? "Waiting to publish" : "Matches public content"}</small></article>
        <article><span>Highlights</span><strong>{draft.highlights.length}</strong><small>Maximum six facts</small></article>
        <article><span>Revisions</span><strong>{content.revisions.length}</strong><small>Latest ten publications</small></article>
      </section>

      <section className="admin-card">
        <div className="admin-orders-heading"><div><h2>About Us Management</h2><p>Edit the draft, review its bilingual preview, then publish intentionally.</p></div><div className="admin-heading-actions"><button className="admin-secondary-button" disabled={loading} onClick={() => void refresh()} type="button">{loading ? "Refreshing…" : "Refresh"}</button><button className="admin-secondary-button" disabled={saving || !dirty} onClick={() => void saveDraft()} type="button">{saving ? "Saving…" : "Save Draft"}</button><button className="admin-primary-button" disabled={publishing || dirty || !content.hasUnpublishedChanges} onClick={() => void publish()} type="button">{publishing ? "Publishing…" : "Publish"}</button></div></div>
        <div className={`admin-about-workflow ${dirty ? "unsaved" : content.hasUnpublishedChanges ? "pending" : "published"}`}><strong>{dirty ? "Unsaved form changes" : content.hasUnpublishedChanges ? "Draft saved — ready to publish" : "Published content is current"}</strong><span>{dirty ? "Save the draft before leaving or publishing." : `Last published ${dateTime(content.publishedAt)} by ${content.publishedBy.displayName}`}</span></div>
        {error ? <p className="admin-orders-error" role="alert">{error}</p> : null}

        <div className="admin-about-preview-toolbar"><strong>Draft Preview</strong><div><button className={previewLocale === "de" ? "active" : ""} onClick={() => setPreviewLocale("de")} type="button">DE</button><button className={previewLocale === "en" ? "active" : ""} onClick={() => setPreviewLocale("en")} type="button">EN</button></div></div>
        <div className={`admin-about-preview admin-about-preview-${draft.layout}`}>
          <div className="admin-about-preview-media">
            {draft.mainImageUrl ? <div aria-label={draft.mainImageAlt[locale] || draft.mainImageAlt.de} className="admin-about-preview-main" role="img" style={{ backgroundImage: `url(${draft.mainImageUrl})` }} /> : <div className="admin-about-preview-main admin-about-preview-placeholder">E&amp;O</div>}
            {draft.secondaryImageUrl ? <div aria-label={draft.secondaryImageAlt[locale] || draft.secondaryImageAlt.de} className="admin-about-preview-secondary" role="img" style={{ backgroundImage: `url(${draft.secondaryImageUrl})` }} /> : null}
          </div>
          <div className="admin-about-preview-copy"><span>{draft.eyebrow[locale] || draft.eyebrow.de}</span><h3>{draft.heading[locale] || draft.heading.de}</h3><p>{draft.description[locale] || draft.description.de}</p><div>{draft.highlights.map((highlight, index) => <article key={index}><strong>{highlight.value[locale] || highlight.value.de}</strong><small>{highlight.label[locale] || highlight.label.de}</small></article>)}</div></div>
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card-title-row"><div><h2>Content Draft</h2><p>German fields are required. English fields fall back to German.</p></div><label className="admin-form-check"><input checked={draft.isVisible} onChange={(event) => setDraft({ ...draft, isVisible: event.target.checked })} type="checkbox" />Section visible after publish</label></div>
        <div className="admin-form-grid admin-about-form-grid">
          <label>German eyebrow<input maxLength={80} onChange={(event) => setDraft({ ...draft, eyebrow: { ...draft.eyebrow, de: event.target.value } })} value={draft.eyebrow.de} /></label>
          <label>English eyebrow<input maxLength={80} onChange={(event) => setDraft({ ...draft, eyebrow: { ...draft.eyebrow, en: event.target.value } })} value={draft.eyebrow.en} /></label>
          <label>German heading<input maxLength={180} onChange={(event) => setDraft({ ...draft, heading: { ...draft.heading, de: event.target.value } })} value={draft.heading.de} /></label>
          <label>English heading<input maxLength={180} onChange={(event) => setDraft({ ...draft, heading: { ...draft.heading, en: event.target.value } })} value={draft.heading.en} /></label>
          <label>German description<textarea maxLength={4000} onChange={(event) => setDraft({ ...draft, description: { ...draft.description, de: event.target.value } })} value={draft.description.de} /></label>
          <label>English description<textarea maxLength={4000} onChange={(event) => setDraft({ ...draft, description: { ...draft.description, en: event.target.value } })} value={draft.description.en} /></label>
          <label className="admin-form-wide">Main image URL<input onChange={(event) => setDraft({ ...draft, mainImageUrl: event.target.value })} placeholder="https://cdn.example.com/restaurant.jpg" type="url" value={draft.mainImageUrl} /></label>
          <label>German main image alt text<input maxLength={300} onChange={(event) => setDraft({ ...draft, mainImageAlt: { ...draft.mainImageAlt, de: event.target.value } })} value={draft.mainImageAlt.de} /></label>
          <label>English main image alt text<input maxLength={300} onChange={(event) => setDraft({ ...draft, mainImageAlt: { ...draft.mainImageAlt, en: event.target.value } })} value={draft.mainImageAlt.en} /></label>
          <label className="admin-form-wide">Optional secondary image URL<input onChange={(event) => setDraft({ ...draft, secondaryImageUrl: event.target.value })} placeholder="https://cdn.example.com/kitchen.jpg" type="url" value={draft.secondaryImageUrl} /></label>
          <label>German secondary image alt text<input maxLength={300} onChange={(event) => setDraft({ ...draft, secondaryImageAlt: { ...draft.secondaryImageAlt, de: event.target.value } })} value={draft.secondaryImageAlt.de} /></label>
          <label>English secondary image alt text<input maxLength={300} onChange={(event) => setDraft({ ...draft, secondaryImageAlt: { ...draft.secondaryImageAlt, en: event.target.value } })} value={draft.secondaryImageAlt.en} /></label>
          <label>Layout<select onChange={(event) => setDraft({ ...draft, layout: event.target.value as AboutPayload["layout"] })} value={draft.layout}><option value="image-left">Image left</option><option value="image-right">Image right</option></select></label>
        </div>

        <div className="admin-about-highlights-heading"><div><h3>Highlights &amp; Facts</h3><p>Add up to six short facts.</p></div><button className="admin-secondary-button" disabled={draft.highlights.length >= 6} onClick={() => setDraft({ ...draft, highlights: [...draft.highlights, { label: { de: "", en: "" }, value: { de: "", en: "" } }] })} type="button">Add Highlight</button></div>
        <div className="admin-about-highlight-list">{draft.highlights.map((highlight, index) => <div className="admin-about-highlight-row" key={index}>
          <label>DE value<input onChange={(event) => setDraft({ ...draft, highlights: draft.highlights.map((item, itemIndex) => itemIndex === index ? { ...item, value: { ...item.value, de: event.target.value } } : item) })} value={highlight.value.de} /></label>
          <label>DE label<input onChange={(event) => setDraft({ ...draft, highlights: draft.highlights.map((item, itemIndex) => itemIndex === index ? { ...item, label: { ...item.label, de: event.target.value } } : item) })} value={highlight.label.de} /></label>
          <label>EN value<input onChange={(event) => setDraft({ ...draft, highlights: draft.highlights.map((item, itemIndex) => itemIndex === index ? { ...item, value: { ...item.value, en: event.target.value } } : item) })} value={highlight.value.en} /></label>
          <label>EN label<input onChange={(event) => setDraft({ ...draft, highlights: draft.highlights.map((item, itemIndex) => itemIndex === index ? { ...item, label: { ...item.label, en: event.target.value } } : item) })} value={highlight.label.en} /></label>
          <button aria-label={`Remove highlight ${index + 1}`} onClick={() => setDraft({ ...draft, highlights: draft.highlights.filter((_, itemIndex) => itemIndex !== index) })} type="button">×</button>
        </div>)}</div>
        <div className="admin-modal-actions"><button className="admin-secondary-button" disabled={saving || !dirty} onClick={() => void saveDraft()} type="button">{saving ? "Saving…" : "Save Draft"}</button></div>
      </section>

      <section className="admin-card"><div className="admin-card-title-row"><div><h2>Revision History</h2><p>Restore an earlier publication into the draft, review it, then publish again.</p></div></div>{content.revisions.length ? <div className="admin-about-revisions">{content.revisions.map((revision) => <article key={revision.id}><div><strong>{revision.heading.en || revision.heading.de}</strong><span>Published {dateTime(revision.publishedAt)} by {revision.publishedBy.displayName}</span></div><button className="admin-secondary-button" disabled={restoring === revision.id} onClick={() => void restore(revision.id)} type="button">{restoring === revision.id ? "Restoring…" : "Restore to Draft"}</button></article>)}</div> : <div className="admin-orders-empty">Revision history will appear after the next publication.</div>}</section>
    </div>
  );
}
