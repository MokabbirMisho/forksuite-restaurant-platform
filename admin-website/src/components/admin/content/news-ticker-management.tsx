"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type PublicationState = "draft" | "inactive" | "scheduled" | "expired" | "live";

export type AdminNewsTickerMessage = {
  id: string;
  message: { de: string; en: string };
  linkUrl: string;
  startsAt: string | null;
  endsAt: string | null;
  backgroundColor: string;
  textColor: string;
  displayOrder: number;
  status: "draft" | "published";
  isActive: boolean;
  publicationState: PublicationState;
  updatedBy: { id: string; displayName: string };
  createdAt: string;
  updatedAt: string;
};

type EditorState = {
  id: string | null;
  de: string;
  en: string;
  linkUrl: string;
  startsAt: string;
  endsAt: string;
  backgroundColor: string;
  textColor: string;
  displayOrder: string;
  status: "draft" | "published";
  isActive: boolean;
};

const emptyEditor: EditorState = {
  id: null,
  de: "",
  en: "",
  linkUrl: "",
  startsAt: "",
  endsAt: "",
  backgroundColor: "#171512",
  textColor: "#f7f3ea",
  displayOrder: "0",
  status: "draft",
  isActive: true,
};

const stateLabels: Record<PublicationState, string> = {
  draft: "Draft",
  inactive: "Inactive",
  scheduled: "Scheduled",
  expired: "Expired",
  live: "Live",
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

function editorFor(message: AdminNewsTickerMessage): EditorState {
  return {
    id: message.id,
    de: message.message.de,
    en: message.message.en,
    linkUrl: message.linkUrl,
    startsAt: inputDateTime(message.startsAt),
    endsAt: inputDateTime(message.endsAt),
    backgroundColor: message.backgroundColor,
    textColor: message.textColor,
    displayOrder: String(message.displayOrder),
    status: message.status,
    isActive: message.isActive,
  };
}

export function NewsTickerManagement({ initialMessages, initialError = "" }: { initialMessages: AdminNewsTickerMessage[]; initialError?: string }) {
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [error, setError] = useState(initialError);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  const metrics = useMemo(() => ({
    total: messages.length,
    live: messages.filter((message) => message.publicationState === "live").length,
    scheduled: messages.filter((message) => message.publicationState === "scheduled").length,
    draft: messages.filter((message) => message.publicationState === "draft").length,
  }), [messages]);

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/news-ticker", { cache: "no-store" });
      if (response.status === 401) {
        router.replace("/login");
        router.refresh();
        return;
      }
      if (!response.ok) throw new Error("News ticker messages could not be loaded.");
      const payload = (await response.json()) as { messages: AdminNewsTickerMessage[] };
      setMessages(payload.messages);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "News ticker messages could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  async function save() {
    if (!editor) return;
    setSaving(true);
    setError("");
    try {
      const payload = {
        message: { de: editor.de, en: editor.en },
        linkUrl: editor.linkUrl,
        startsAt: editor.startsAt ? new Date(editor.startsAt).toISOString() : "",
        endsAt: editor.endsAt ? new Date(editor.endsAt).toISOString() : "",
        backgroundColor: editor.backgroundColor,
        textColor: editor.textColor,
        displayOrder: Number(editor.displayOrder),
        status: editor.status,
        isActive: editor.isActive,
      };
      const response = await fetch(editor.id ? `/api/news-ticker/${encodeURIComponent(editor.id)}` : "/api/news-ticker", {
        method: editor.id ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.status === 401) {
        router.replace("/login");
        router.refresh();
        return;
      }
      const result = (await response.json()) as { message?: AdminNewsTickerMessage; error?: { message?: string } };
      if (!response.ok || !result.message) throw new Error(result.error?.message ?? "The news ticker message could not be saved.");
      setMessages((current) => editor.id
        ? current.map((message) => message.id === result.message!.id ? result.message! : message).sort((a, b) => a.displayOrder - b.displayOrder)
        : [...current, result.message!].sort((a, b) => a.displayOrder - b.displayOrder));
      setEditor(null);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "The news ticker message could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-ticker-stack">
      <section className="admin-ticker-metrics">
        <article><span>Total Messages</span><strong>{metrics.total}</strong><small>Drafts and published entries</small></article>
        <article><span>Live Now</span><strong>{metrics.live}</strong><small>Visible on the sales website</small></article>
        <article><span>Scheduled</span><strong>{metrics.scheduled}</strong><small>Will publish automatically</small></article>
        <article><span>Drafts</span><strong>{metrics.draft}</strong><small>Not visible to customers</small></article>
      </section>

      <section className="admin-card">
        <div className="admin-orders-heading">
          <div><h2>News Ticker Management</h2><p>Create bilingual announcements, offers, and scheduled website notices.</p></div>
          <div className="admin-heading-actions">
            <button className="admin-secondary-button" disabled={loading} onClick={() => void refresh()} type="button">{loading ? "Refreshing…" : "Refresh"}</button>
            <button className="admin-primary-button" onClick={() => setEditor({ ...emptyEditor, displayOrder: String(messages.length) })} type="button">Add Message</button>
          </div>
        </div>
        <div className="admin-ticker-guidance"><strong>Publishing rule</strong><span>Only active, published messages inside their optional date window appear publicly. English falls back to German when left empty.</span></div>
        {error ? <p className="admin-orders-error" role="alert">{error}</p> : null}
        {!loading && messages.length === 0 ? <div className="admin-orders-empty">No ticker messages yet. Create the first announcement.</div> : null}
        {messages.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table admin-ticker-table">
              <thead><tr><th>Preview</th><th>Messages</th><th>Link</th><th>Publication Window</th><th>Order</th><th>State</th><th>Last Updated</th><th>Action</th></tr></thead>
              <tbody>{messages.map((message) => (
                <tr key={message.id}>
                  <td><span className="admin-ticker-swatch" style={{ backgroundColor: message.backgroundColor, color: message.textColor }}>Aa</span></td>
                  <td><strong>DE · {message.message.de}</strong><small>EN · {message.message.en || "Falls back to German"}</small></td>
                  <td>{message.linkUrl ? <span>{message.linkUrl}</span> : <small>No link</small>}</td>
                  <td><span>{dateTime(message.startsAt)}</span><small>to {dateTime(message.endsAt)}</small></td>
                  <td><strong>{message.displayOrder}</strong></td>
                  <td><span className={`admin-content-state admin-content-state-${message.publicationState}`}>{stateLabels[message.publicationState]}</span></td>
                  <td><span>{dateTime(message.updatedAt)}</span><small>by {message.updatedBy.displayName}</small></td>
                  <td><button className="admin-customer-view" onClick={() => setEditor(editorFor(message))} type="button">Edit</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : null}
      </section>

      {editor ? (
        <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setEditor(null); }} role="presentation">
          <section aria-labelledby="ticker-editor-title" aria-modal="true" className="admin-modal admin-modal-wide" role="dialog">
            <header className="admin-modal-header">
              <div><h2 id="ticker-editor-title">{editor.id ? "Edit ticker message" : "Add ticker message"}</h2><p>Draft, preview, schedule, and publish website announcements.</p></div>
              <button aria-label="Close ticker editor" disabled={saving} onClick={() => setEditor(null)} type="button">×</button>
            </header>
            <div className="admin-editor-form">
              <div className="admin-ticker-live-preview" style={{ backgroundColor: editor.backgroundColor, color: editor.textColor }}>
                <span className="admin-ticker-preview-dot" />
                {editor.de || "Your German ticker message preview"}
              </div>
              <div className="admin-form-grid admin-ticker-form-grid">
                <label className="admin-form-wide">German message *<input maxLength={180} onChange={(event) => setEditor({ ...editor, de: event.target.value })} required value={editor.de} /><small>{editor.de.length}/180</small></label>
                <label className="admin-form-wide">English message<input maxLength={180} onChange={(event) => setEditor({ ...editor, en: event.target.value })} placeholder="Leave empty to use German" value={editor.en} /><small>{editor.en.length}/180</small></label>
                <label className="admin-form-wide">Optional link<input onChange={(event) => setEditor({ ...editor, linkUrl: event.target.value })} placeholder="/menu or https://example.com" value={editor.linkUrl} /></label>
                <label>Starts at<input onChange={(event) => setEditor({ ...editor, startsAt: event.target.value })} type="datetime-local" value={editor.startsAt} /></label>
                <label>Ends at<input onChange={(event) => setEditor({ ...editor, endsAt: event.target.value })} type="datetime-local" value={editor.endsAt} /></label>
                <label>Background colour<span className="admin-color-field"><input aria-label="Choose background colour" onChange={(event) => setEditor({ ...editor, backgroundColor: event.target.value })} type="color" value={editor.backgroundColor} /><input onChange={(event) => setEditor({ ...editor, backgroundColor: event.target.value })} pattern="#[0-9a-fA-F]{6}" value={editor.backgroundColor} /></span></label>
                <label>Text colour<span className="admin-color-field"><input aria-label="Choose text colour" onChange={(event) => setEditor({ ...editor, textColor: event.target.value })} type="color" value={editor.textColor} /><input onChange={(event) => setEditor({ ...editor, textColor: event.target.value })} pattern="#[0-9a-fA-F]{6}" value={editor.textColor} /></span></label>
                <label>Display order<input min="0" onChange={(event) => setEditor({ ...editor, displayOrder: event.target.value })} required type="number" value={editor.displayOrder} /></label>
                <label>Publishing status<select onChange={(event) => setEditor({ ...editor, status: event.target.value as EditorState["status"] })} value={editor.status}><option value="draft">Draft</option><option value="published">Published</option></select></label>
              </div>
              <label className="admin-form-check"><input checked={editor.isActive} onChange={(event) => setEditor({ ...editor, isActive: event.target.checked })} type="checkbox" />Active</label>
              <div className="admin-modal-actions">
                <button className="admin-secondary-button" disabled={saving} onClick={() => setEditor(null)} type="button">Cancel</button>
                <button className="admin-primary-button" disabled={saving || !editor.de.trim()} onClick={() => void save()} type="button">{saving ? "Saving…" : editor.status === "published" ? "Save & Publish" : "Save Draft"}</button>
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
