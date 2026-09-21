"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type PublicationState = "draft" | "inactive" | "scheduled" | "expired" | "live";

export type AdminSliderSettings = {
  isEnabled: boolean;
  updatedAt: string;
  updatedBy: { id: string; displayName: string };
};

export type AdminSlide = {
  id: string;
  title: { de: string; en: string };
  subtitle: { de: string; en: string };
  buttonLabel: { de: string; en: string };
  buttonUrl: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  textPosition: "left" | "center" | "right";
  overlayOpacity: number;
  displayOrder: number;
  status: "draft" | "published";
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  publicationState: PublicationState;
  updatedBy: { id: string; displayName: string };
  createdAt: string;
  updatedAt: string;
};

type EditorState = {
  id: string | null;
  titleDe: string;
  titleEn: string;
  subtitleDe: string;
  subtitleEn: string;
  buttonDe: string;
  buttonEn: string;
  buttonUrl: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  textPosition: "left" | "center" | "right";
  overlayOpacity: string;
  displayOrder: string;
  status: "draft" | "published";
  isActive: boolean;
  startsAt: string;
  endsAt: string;
};

const emptyEditor: EditorState = {
  id: null, titleDe: "", titleEn: "", subtitleDe: "", subtitleEn: "",
  buttonDe: "", buttonEn: "", buttonUrl: "", desktopImageUrl: "", mobileImageUrl: "",
  textPosition: "left", overlayOpacity: "35", displayOrder: "0", status: "draft",
  isActive: true, startsAt: "", endsAt: "",
};

const stateLabels: Record<PublicationState, string> = {
  draft: "Draft", inactive: "Inactive", scheduled: "Scheduled", expired: "Expired", live: "Live",
};

function dateTime(value: string | null) {
  if (!value) return "No limit";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function inputDateTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function editorFor(slide: AdminSlide): EditorState {
  return {
    id: slide.id, titleDe: slide.title.de, titleEn: slide.title.en,
    subtitleDe: slide.subtitle.de, subtitleEn: slide.subtitle.en,
    buttonDe: slide.buttonLabel.de, buttonEn: slide.buttonLabel.en, buttonUrl: slide.buttonUrl,
    desktopImageUrl: slide.desktopImageUrl, mobileImageUrl: slide.mobileImageUrl,
    textPosition: slide.textPosition, overlayOpacity: String(slide.overlayOpacity),
    displayOrder: String(slide.displayOrder), status: slide.status, isActive: slide.isActive,
    startsAt: inputDateTime(slide.startsAt), endsAt: inputDateTime(slide.endsAt),
  };
}

export function SliderManagement({ initialSettings, initialSlides, initialError = "" }: { initialSettings: AdminSliderSettings | null; initialSlides: AdminSlide[]; initialError?: string }) {
  const router = useRouter();
  const [settings, setSettings] = useState(initialSettings);
  const [slides, setSlides] = useState(initialSlides);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingSlide, setSavingSlide] = useState(false);

  const metrics = useMemo(() => ({
    total: slides.length,
    live: slides.filter((slide) => slide.publicationState === "live").length,
    scheduled: slides.filter((slide) => slide.publicationState === "scheduled").length,
    drafts: slides.filter((slide) => slide.publicationState === "draft").length,
  }), [slides]);

  async function refresh() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/slider", { cache: "no-store" });
      if (response.status === 401) { router.replace("/login"); router.refresh(); return; }
      if (!response.ok) throw new Error("Slider data could not be loaded.");
      const payload = (await response.json()) as { settings: AdminSliderSettings; slides: AdminSlide[] };
      setSettings(payload.settings); setSlides(payload.slides);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : "Slider data could not be loaded."); }
    finally { setLoading(false); }
  }

  async function toggleSlider() {
    if (!settings) return;
    setSavingSettings(true); setError("");
    try {
      const response = await fetch("/api/slider/settings", {
        method: "PATCH", headers: { "content-type": "application/json" },
        body: JSON.stringify({ isEnabled: !settings.isEnabled }),
      });
      if (response.status === 401) { router.replace("/login"); router.refresh(); return; }
      const payload = (await response.json()) as { settings?: AdminSliderSettings; error?: { message?: string } };
      if (!response.ok || !payload.settings) throw new Error(payload.error?.message ?? "Slider setting could not be saved.");
      setSettings(payload.settings);
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "Slider setting could not be saved."); }
    finally { setSavingSettings(false); }
  }

  async function saveSlide() {
    if (!editor) return;
    setSavingSlide(true); setError("");
    try {
      const payload = {
        title: { de: editor.titleDe, en: editor.titleEn },
        subtitle: { de: editor.subtitleDe, en: editor.subtitleEn },
        buttonLabel: { de: editor.buttonDe, en: editor.buttonEn }, buttonUrl: editor.buttonUrl,
        desktopImageUrl: editor.desktopImageUrl, mobileImageUrl: editor.mobileImageUrl,
        textPosition: editor.textPosition, overlayOpacity: Number(editor.overlayOpacity),
        displayOrder: Number(editor.displayOrder), status: editor.status, isActive: editor.isActive,
        startsAt: editor.startsAt ? new Date(editor.startsAt).toISOString() : "",
        endsAt: editor.endsAt ? new Date(editor.endsAt).toISOString() : "",
      };
      const response = await fetch(editor.id ? `/api/slider/slides/${encodeURIComponent(editor.id)}` : "/api/slider/slides", {
        method: editor.id ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload),
      });
      if (response.status === 401) { router.replace("/login"); router.refresh(); return; }
      const result = (await response.json()) as { slide?: AdminSlide; error?: { message?: string } };
      if (!response.ok || !result.slide) throw new Error(result.error?.message ?? "The slide could not be saved.");
      setSlides((current) => editor.id
        ? current.map((slide) => slide.id === result.slide!.id ? result.slide! : slide).sort((a, b) => a.displayOrder - b.displayOrder)
        : [...current, result.slide!].sort((a, b) => a.displayOrder - b.displayOrder));
      setEditor(null);
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "The slide could not be saved."); }
    finally { setSavingSlide(false); }
  }

  return (
    <div className="admin-slider-stack">
      <section className="admin-slider-metrics">
        <article><span>Total Slides</span><strong>{metrics.total}</strong><small>Drafts and published slides</small></article>
        <article><span>Live Now</span><strong>{metrics.live}</strong><small>Eligible for homepage rotation</small></article>
        <article><span>Scheduled</span><strong>{metrics.scheduled}</strong><small>Will appear automatically</small></article>
        <article><span>Drafts</span><strong>{metrics.drafts}</strong><small>Not visible publicly</small></article>
      </section>

      <section className="admin-card admin-slider-control">
        <div><span className={`admin-slider-global-state ${settings?.isEnabled ? "enabled" : ""}`}>{settings?.isEnabled ? "Slider enabled" : "Slider disabled"}</span><h2>Homepage Slider</h2><p>When disabled or without live slides, the ordering-safe static hero is shown automatically.</p></div>
        <button className={settings?.isEnabled ? "admin-secondary-button" : "admin-primary-button"} disabled={!settings || savingSettings} onClick={() => void toggleSlider()} type="button">{savingSettings ? "Saving…" : settings?.isEnabled ? "Disable Slider" : "Enable Slider"}</button>
      </section>

      <section className="admin-card">
        <div className="admin-orders-heading"><div><h2>Slider Management</h2><p>Manage responsive bilingual hero slides, scheduling, and publication.</p></div><div className="admin-heading-actions"><button className="admin-secondary-button" disabled={loading} onClick={() => void refresh()} type="button">{loading ? "Refreshing…" : "Refresh"}</button><button className="admin-primary-button" onClick={() => setEditor({ ...emptyEditor, displayOrder: String(slides.length) })} type="button">Add Slide</button></div></div>
        <div className="admin-ticker-guidance"><strong>Publishing rule</strong><span>Only active, published slides inside their optional date window rotate publicly. English and mobile image fields fall back automatically.</span></div>
        {error ? <p className="admin-orders-error" role="alert">{error}</p> : null}
        {!loading && slides.length === 0 ? <div className="admin-orders-empty">No slides yet. The static homepage hero remains active.</div> : null}
        {slides.length > 0 ? <div className="admin-table-wrap"><table className="admin-table admin-slider-table">
          <thead><tr><th>Preview</th><th>Titles</th><th>Media</th><th>Button</th><th>Layout</th><th>Window</th><th>Order</th><th>State</th><th>Action</th></tr></thead>
          <tbody>{slides.map((slide) => <tr key={slide.id}>
            <td><span className="admin-slide-thumb" style={slide.desktopImageUrl ? { backgroundImage: `linear-gradient(rgba(0,0,0,${slide.overlayOpacity / 100}),rgba(0,0,0,${slide.overlayOpacity / 100})),url(${slide.desktopImageUrl})` } : undefined}>{slide.desktopImageUrl ? "" : slide.title.de.charAt(0)}</span></td>
            <td><strong>DE · {slide.title.de}</strong><small>EN · {slide.title.en || "Falls back to German"}</small></td>
            <td><span>{slide.desktopImageUrl ? "Desktop image" : "Theme background"}</span><small>{slide.mobileImageUrl ? "Separate mobile image" : "Mobile uses desktop"}</small></td>
            <td><span>{slide.buttonLabel.de || "No button"}</span><small>{slide.buttonUrl || "No destination"}</small></td>
            <td><span>{slide.textPosition}</span><small>{slide.overlayOpacity}% overlay</small></td>
            <td><span>{dateTime(slide.startsAt)}</span><small>to {dateTime(slide.endsAt)}</small></td>
            <td><strong>{slide.displayOrder}</strong></td>
            <td><span className={`admin-content-state admin-content-state-${slide.publicationState}`}>{stateLabels[slide.publicationState]}</span></td>
            <td><button className="admin-customer-view" onClick={() => setEditor(editorFor(slide))} type="button">Edit</button></td>
          </tr>)}</tbody>
        </table></div> : null}
      </section>

      {editor ? <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !savingSlide) setEditor(null); }} role="presentation">
        <section aria-labelledby="slide-editor-title" aria-modal="true" className="admin-modal admin-modal-wide" role="dialog">
          <header className="admin-modal-header"><div><h2 id="slide-editor-title">{editor.id ? "Edit homepage slide" : "Add homepage slide"}</h2><p>Preview and manage the responsive public hero content.</p></div><button aria-label="Close slide editor" disabled={savingSlide} onClick={() => setEditor(null)} type="button">×</button></header>
          <div className="admin-editor-form">
            <div className={`admin-slide-editor-preview admin-slide-editor-${editor.textPosition}`} style={editor.desktopImageUrl ? { backgroundImage: `linear-gradient(rgba(0,0,0,${Number(editor.overlayOpacity) / 100}),rgba(0,0,0,${Number(editor.overlayOpacity) / 100})),url(${editor.desktopImageUrl})` } : undefined}>
              <div><h3>{editor.titleDe || "German slide title"}</h3><p>{editor.subtitleDe || "German slide subtitle preview"}</p>{editor.buttonDe ? <span>{editor.buttonDe}</span> : null}</div>
            </div>
            <div className="admin-form-grid admin-slide-form-grid">
              <label>German title *<input maxLength={160} onChange={(event) => setEditor({ ...editor, titleDe: event.target.value })} value={editor.titleDe} /></label>
              <label>English title<input maxLength={160} onChange={(event) => setEditor({ ...editor, titleEn: event.target.value })} placeholder="Falls back to German" value={editor.titleEn} /></label>
              <label>German subtitle<textarea maxLength={300} onChange={(event) => setEditor({ ...editor, subtitleDe: event.target.value })} value={editor.subtitleDe} /></label>
              <label>English subtitle<textarea maxLength={300} onChange={(event) => setEditor({ ...editor, subtitleEn: event.target.value })} placeholder="Falls back to German" value={editor.subtitleEn} /></label>
              <label>German button label<input maxLength={80} onChange={(event) => setEditor({ ...editor, buttonDe: event.target.value })} value={editor.buttonDe} /></label>
              <label>English button label<input maxLength={80} onChange={(event) => setEditor({ ...editor, buttonEn: event.target.value })} value={editor.buttonEn} /></label>
              <label className="admin-form-wide">Button destination<input onChange={(event) => setEditor({ ...editor, buttonUrl: event.target.value })} placeholder="/menu or https://example.com" value={editor.buttonUrl} /></label>
              <label className="admin-form-wide">Desktop image URL<input onChange={(event) => setEditor({ ...editor, desktopImageUrl: event.target.value })} placeholder="https://cdn.example.com/desktop.jpg" type="url" value={editor.desktopImageUrl} /></label>
              <label className="admin-form-wide">Optional mobile image URL<input onChange={(event) => setEditor({ ...editor, mobileImageUrl: event.target.value })} placeholder="Uses desktop image when empty" type="url" value={editor.mobileImageUrl} /></label>
              <label>Text position<select onChange={(event) => setEditor({ ...editor, textPosition: event.target.value as EditorState["textPosition"] })} value={editor.textPosition}><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label>
              <label>Overlay darkness · {editor.overlayOpacity}%<input max="90" min="0" onChange={(event) => setEditor({ ...editor, overlayOpacity: event.target.value })} type="range" value={editor.overlayOpacity} /></label>
              <label>Starts at<input onChange={(event) => setEditor({ ...editor, startsAt: event.target.value })} type="datetime-local" value={editor.startsAt} /></label>
              <label>Ends at<input onChange={(event) => setEditor({ ...editor, endsAt: event.target.value })} type="datetime-local" value={editor.endsAt} /></label>
              <label>Display order<input min="0" onChange={(event) => setEditor({ ...editor, displayOrder: event.target.value })} type="number" value={editor.displayOrder} /></label>
              <label>Publishing status<select onChange={(event) => setEditor({ ...editor, status: event.target.value as EditorState["status"] })} value={editor.status}><option value="draft">Draft</option><option value="published">Published</option></select></label>
            </div>
            <label className="admin-form-check"><input checked={editor.isActive} onChange={(event) => setEditor({ ...editor, isActive: event.target.checked })} type="checkbox" />Active</label>
            <div className="admin-modal-actions"><button className="admin-secondary-button" disabled={savingSlide} onClick={() => setEditor(null)} type="button">Cancel</button><button className="admin-primary-button" disabled={savingSlide || !editor.titleDe.trim() || Boolean(editor.buttonDe.trim()) !== Boolean(editor.buttonUrl.trim())} onClick={() => void saveSlide()} type="button">{savingSlide ? "Saving…" : editor.status === "published" ? "Save & Publish" : "Save Draft"}</button></div>
          </div>
        </section>
      </div> : null}
    </div>
  );
}
