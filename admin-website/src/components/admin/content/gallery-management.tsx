"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type LocalizedText = { de: string; en: string };
type GalleryImage = { key: string; imageUrl: string; alt: LocalizedText; caption: LocalizedText; displayOrder: number; isActive: boolean };

export type GalleryPayload = {
  eyebrow: LocalizedText;
  heading: LocalizedText;
  description: LocalizedText;
  images: GalleryImage[];
  isVisible: boolean;
};

export type AdminGalleryContent = {
  draft: GalleryPayload;
  published: GalleryPayload;
  hasUnpublishedChanges: boolean;
  publishedAt: string;
  publishedBy: { id: string; displayName: string };
  updatedAt: string;
  updatedBy: { id: string; displayName: string };
  revisions: Array<{ id: string; publishedAt: string; publishedBy: { id: string; displayName: string }; heading: LocalizedText; imageCount: number }>;
};

function dateTime(value: string) { return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)); }

export function GalleryManagement({ initialContent, initialError = "" }: { initialContent: AdminGalleryContent | null; initialError?: string }) {
  const router = useRouter();
  const [content, setContent] = useState(initialContent);
  const [draft, setDraft] = useState<GalleryPayload | null>(initialContent?.draft ?? null);
  const [savedSignature, setSavedSignature] = useState(() => JSON.stringify(initialContent?.draft ?? null));
  const [previewLocale, setPreviewLocale] = useState<"de" | "en">("de");
  const [error, setError] = useState(initialError);
  const [action, setAction] = useState<"refresh" | "save" | "publish" | string | null>(null);
  const dirty = useMemo(() => draft ? JSON.stringify(draft) !== savedSignature : false, [draft, savedSignature]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty) event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function apply(next: AdminGalleryContent) { setContent(next); setDraft(next.draft); setSavedSignature(JSON.stringify(next.draft)); }

  async function read(response: Response) {
    if (response.status === 401) { router.replace("/login"); router.refresh(); return null; }
    const payload = (await response.json()) as { content?: AdminGalleryContent; error?: { message?: string } };
    if (!response.ok || !payload.content) throw new Error(payload.error?.message ?? "Gallery content could not be saved.");
    return payload.content;
  }

  async function run(kind: "refresh" | "save" | "publish", url: string, method = "GET") {
    if (kind === "refresh" && dirty && !window.confirm("Discard unsaved changes and reload the saved draft?")) return;
    setAction(kind); setError("");
    try {
      const next = await read(await fetch(url, { method, headers: method === "PATCH" ? { "content-type": "application/json" } : undefined, body: method === "PATCH" ? JSON.stringify(draft) : undefined, cache: "no-store" }));
      if (next) apply(next);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Gallery action failed."); }
    finally { setAction(null); }
  }

  async function restore(revisionId: string) {
    if (dirty && !window.confirm("Discard unsaved changes and restore this revision into the draft?")) return;
    setAction(revisionId); setError("");
    try {
      const next = await read(await fetch(`/api/gallery/revisions/${encodeURIComponent(revisionId)}/restore`, { method: "POST" }));
      if (next) apply(next);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Revision could not be restored."); }
    finally { setAction(null); }
  }

  if (!content || !draft) return <section className="admin-card"><p className="admin-orders-error" role="alert">{error || "Gallery content is unavailable."}</p><button className="admin-secondary-button" onClick={() => void run("refresh", "/api/gallery")} type="button">Retry</button></section>;

  const local = (value: LocalizedText) => value[previewLocale] || value.de;
  const activeImages = [...draft.images].filter((image) => image.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
  const updateImage = (index: number, update: Partial<GalleryImage>) => setDraft({ ...draft, images: draft.images.map((image, imageIndex) => imageIndex === index ? { ...image, ...update } : image) });
  const addImage = () => setDraft({ ...draft, images: [...draft.images, { key: crypto.randomUUID(), imageUrl: "", alt: { de: "", en: "" }, caption: { de: "", en: "" }, displayOrder: draft.images.length, isActive: true }] });

  return <div className="admin-gallery-stack">
    <section className="admin-gallery-metrics">
      <article><span>Public Visibility</span><strong>{content.published.isVisible ? "Visible" : "Hidden"}</strong><small>Current publication</small></article>
      <article><span>Draft Status</span><strong>{dirty ? "Unsaved" : content.hasUnpublishedChanges ? "Saved" : "Current"}</strong><small>{content.hasUnpublishedChanges ? "Waiting to publish" : "Matches public gallery"}</small></article>
      <article><span>Active Images</span><strong>{activeImages.length}</strong><small>Maximum twelve images</small></article>
      <article><span>Revisions</span><strong>{content.revisions.length}</strong><small>Latest ten publications</small></article>
    </section>

    <section className="admin-card">
      <div className="admin-orders-heading"><div><h2>Gallery Management</h2><p>Edit the bilingual gallery draft, preview it, then publish intentionally.</p></div><div className="admin-heading-actions"><button className="admin-secondary-button" disabled={action !== null} onClick={() => void run("refresh", "/api/gallery")} type="button">Refresh</button><button className="admin-secondary-button" disabled={action !== null || !dirty} onClick={() => void run("save", "/api/gallery/draft", "PATCH")} type="button">{action === "save" ? "Saving…" : "Save Draft"}</button><button className="admin-primary-button" disabled={action !== null || dirty || !content.hasUnpublishedChanges} onClick={() => void run("publish", "/api/gallery/publish", "POST")} type="button">{action === "publish" ? "Publishing…" : "Publish"}</button></div></div>
      <div className={`admin-about-workflow ${dirty ? "unsaved" : content.hasUnpublishedChanges ? "pending" : "published"}`}><strong>{dirty ? "Unsaved form changes" : content.hasUnpublishedChanges ? "Draft saved — ready to publish" : "Published gallery is current"}</strong><span>{dirty ? "Save the draft before leaving or publishing." : `Last published ${dateTime(content.publishedAt)} by ${content.publishedBy.displayName}`}</span></div>
      {error ? <p className="admin-orders-error" role="alert">{error}</p> : null}
      <div className="admin-about-preview-toolbar"><strong>Draft Preview</strong><div><button className={previewLocale === "de" ? "active" : ""} onClick={() => setPreviewLocale("de")} type="button">DE</button><button className={previewLocale === "en" ? "active" : ""} onClick={() => setPreviewLocale("en")} type="button">EN</button></div></div>
      <div className="admin-gallery-preview"><header><span>{local(draft.eyebrow)}</span><h3>{local(draft.heading)}</h3><p>{local(draft.description)}</p></header><div>{activeImages.length ? activeImages.map((image) => <figure key={image.key} style={{ backgroundImage: image.imageUrl ? `url(${image.imageUrl})` : undefined }}><span>{image.imageUrl ? "" : "Image URL"}</span>{local(image.caption) ? <figcaption>{local(image.caption)}</figcaption> : null}</figure>) : <p className="admin-gallery-empty">No active images in this draft.</p>}</div></div>
    </section>

    <section className="admin-card">
      <div className="admin-card-title-row"><div><h2>Gallery Draft</h2><p>German fields and German image alt text are required. English falls back to German.</p></div><label className="admin-form-check"><input checked={draft.isVisible} onChange={(event) => setDraft({ ...draft, isVisible: event.target.checked })} type="checkbox" />Section visible after publish</label></div>
      <div className="admin-form-grid admin-gallery-form">
        <label>German eyebrow<input maxLength={80} onChange={(event) => setDraft({ ...draft, eyebrow: { ...draft.eyebrow, de: event.target.value } })} value={draft.eyebrow.de} /></label>
        <label>English eyebrow<input maxLength={80} onChange={(event) => setDraft({ ...draft, eyebrow: { ...draft.eyebrow, en: event.target.value } })} value={draft.eyebrow.en} /></label>
        <label>German heading<input maxLength={180} onChange={(event) => setDraft({ ...draft, heading: { ...draft.heading, de: event.target.value } })} value={draft.heading.de} /></label>
        <label>English heading<input maxLength={180} onChange={(event) => setDraft({ ...draft, heading: { ...draft.heading, en: event.target.value } })} value={draft.heading.en} /></label>
        <label>German description<textarea maxLength={600} onChange={(event) => setDraft({ ...draft, description: { ...draft.description, de: event.target.value } })} value={draft.description.de} /></label>
        <label>English description<textarea maxLength={600} onChange={(event) => setDraft({ ...draft, description: { ...draft.description, en: event.target.value } })} value={draft.description.en} /></label>
      </div>

      <div className="admin-about-highlights-heading"><div><h3>Gallery Images</h3><p>Use hosted HTTP(S) image URLs. Drag-and-drop upload can be added with media storage later.</p></div><button className="admin-secondary-button" disabled={draft.images.length >= 12} onClick={addImage} type="button">Add Image</button></div>
      <div className="admin-gallery-editor-list">{draft.images.map((image, index) => <article key={image.key}>
        <div className="admin-gallery-editor-thumb" style={{ backgroundImage: image.imageUrl ? `url(${image.imageUrl})` : undefined }}>{image.imageUrl ? "" : index + 1}</div>
        <div className="admin-gallery-editor-fields">
          <label className="admin-form-wide">Image URL<input onChange={(event) => updateImage(index, { imageUrl: event.target.value })} placeholder="https://cdn.example.com/gallery.jpg" type="url" value={image.imageUrl} /></label>
          <label>German alt text<input maxLength={300} onChange={(event) => updateImage(index, { alt: { ...image.alt, de: event.target.value } })} value={image.alt.de} /></label>
          <label>English alt text<input maxLength={300} onChange={(event) => updateImage(index, { alt: { ...image.alt, en: event.target.value } })} value={image.alt.en} /></label>
          <label>German caption<input maxLength={300} onChange={(event) => updateImage(index, { caption: { ...image.caption, de: event.target.value } })} value={image.caption.de} /></label>
          <label>English caption<input maxLength={300} onChange={(event) => updateImage(index, { caption: { ...image.caption, en: event.target.value } })} value={image.caption.en} /></label>
          <label>Display order<input min={0} max={999} onChange={(event) => updateImage(index, { displayOrder: Number(event.target.value) })} type="number" value={image.displayOrder} /></label>
          <label className="admin-form-check"><input checked={image.isActive} onChange={(event) => updateImage(index, { isActive: event.target.checked })} type="checkbox" />Active after publish</label>
        </div>
        <button aria-label={`Remove image ${index + 1}`} className="admin-gallery-remove" onClick={() => setDraft({ ...draft, images: draft.images.filter((_, imageIndex) => imageIndex !== index) })} type="button">×</button>
      </article>)}</div>
      <div className="admin-modal-actions"><button className="admin-secondary-button" disabled={action !== null || !dirty} onClick={() => void run("save", "/api/gallery/draft", "PATCH")} type="button">Save Draft</button></div>
    </section>

    <section className="admin-card"><div className="admin-card-title-row"><div><h2>Revision History</h2><p>Restore a publication into the draft, review it, then publish again.</p></div></div>{content.revisions.length ? <div className="admin-about-revisions">{content.revisions.map((revision) => <article key={revision.id}><div><strong>{revision.heading.en || revision.heading.de}</strong><span>{revision.imageCount} images · Published {dateTime(revision.publishedAt)} by {revision.publishedBy.displayName}</span></div><button className="admin-secondary-button" disabled={action !== null} onClick={() => void restore(revision.id)} type="button">{action === revision.id ? "Restoring…" : "Restore to Draft"}</button></article>)}</div> : <div className="admin-orders-empty">Revision history will appear after the next publication.</div>}</section>
  </div>;
}
