"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export type AdminNavigationItem = {
  key: string;
  label: { de: string; en: string };
  url: string;
  displayOrder: number;
  isActive: boolean;
  showDesktop: boolean;
  showMobile: boolean;
  isRequired: boolean;
};

export type AdminHeaderSettings = {
  displayName: string;
  logoUrl: string;
  locationLabel: string;
  navigationItems: AdminNavigationItem[];
  orderButton: { label: { de: string; en: string }; isVisible: boolean };
  languageSwitcherVisible: boolean;
  phoneShortcutVisible: boolean;
  updatedBy: { id: string; displayName: string };
  updatedAt: string;
};

type NavigationEditor = {
  originalKey: string | null;
  key: string;
  de: string;
  en: string;
  url: string;
  displayOrder: string;
  isActive: boolean;
  showDesktop: boolean;
  showMobile: boolean;
  isRequired: boolean;
};

const emptyEditor: NavigationEditor = {
  originalKey: null,
  key: "",
  de: "",
  en: "",
  url: "",
  displayOrder: "0",
  isActive: true,
  showDesktop: true,
  showMobile: true,
  isRequired: false,
};

function editorFor(item: AdminNavigationItem): NavigationEditor {
  return {
    originalKey: item.key,
    key: item.key,
    de: item.label.de,
    en: item.label.en,
    url: item.url,
    displayOrder: String(item.displayOrder),
    isActive: item.isActive,
    showDesktop: item.showDesktop,
    showMobile: item.showMobile,
    isRequired: item.isRequired,
  };
}

function dateTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function HeaderNavigationManagement({ initialHeader, initialError = "" }: { initialHeader: AdminHeaderSettings | null; initialError?: string }) {
  const router = useRouter();
  const [header, setHeader] = useState(initialHeader);
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingNavigation, setSavingNavigation] = useState(false);
  const [editor, setEditor] = useState<NavigationEditor | null>(null);

  const metrics = useMemo(() => ({
    total: header?.navigationItems.length ?? 0,
    active: header?.navigationItems.filter((item) => item.isActive).length ?? 0,
    desktop: header?.navigationItems.filter((item) => item.isActive && item.showDesktop).length ?? 0,
    mobile: header?.navigationItems.filter((item) => item.isActive && item.showMobile).length ?? 0,
  }), [header]);

  async function handleResponse(response: Response) {
    if (response.status === 401) {
      router.replace("/login");
      router.refresh();
      return null;
    }
    const payload = (await response.json()) as { header?: AdminHeaderSettings; error?: { message?: string } };
    if (!response.ok || !payload.header) throw new Error(payload.error?.message ?? "Header settings could not be saved.");
    return payload.header;
  }

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const next = await handleResponse(await fetch("/api/header-navigation", { cache: "no-store" }));
      if (next) setHeader(next);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Header settings could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  async function saveSettings() {
    if (!header) return;
    setSavingSettings(true);
    setError("");
    try {
      const next = await handleResponse(await fetch("/api/header-navigation", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          displayName: header.displayName,
          logoUrl: header.logoUrl,
          locationLabel: header.locationLabel,
          orderButton: header.orderButton,
          languageSwitcherVisible: header.languageSwitcherVisible,
          phoneShortcutVisible: header.phoneShortcutVisible,
        }),
      }));
      if (next) setHeader(next);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Header settings could not be saved.");
    } finally {
      setSavingSettings(false);
    }
  }

  async function saveNavigation() {
    if (!editor) return;
    setSavingNavigation(true);
    setError("");
    try {
      const payload = {
        label: { de: editor.de, en: editor.en },
        url: editor.url,
        displayOrder: Number(editor.displayOrder),
        isActive: editor.isRequired ? true : editor.isActive,
        showDesktop: editor.showDesktop,
        showMobile: editor.showMobile,
      };
      const target = editor.originalKey
        ? `/api/header-navigation/navigation/${encodeURIComponent(editor.originalKey)}`
        : "/api/header-navigation/navigation";
      const next = await handleResponse(await fetch(target, {
        method: editor.originalKey ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(editor.originalKey ? payload : { key: editor.key, ...payload }),
      }));
      if (next) {
        setHeader(next);
        setEditor(null);
      }
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Navigation item could not be saved.");
    } finally {
      setSavingNavigation(false);
    }
  }

  if (!header) {
    return <section className="admin-card"><p className="admin-orders-error" role="alert">{error || "Header settings are unavailable."}</p><button className="admin-secondary-button" onClick={() => void refresh()} type="button">Retry</button></section>;
  }

  const previewItems = header.navigationItems.filter((item) => item.isActive && item.showDesktop).sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="admin-header-stack">
      <section className="admin-header-metrics">
        <article><span>Navigation Items</span><strong>{metrics.total}</strong><small>Required and optional links</small></article>
        <article><span>Active</span><strong>{metrics.active}</strong><small>Enabled in at least one view</small></article>
        <article><span>Desktop</span><strong>{metrics.desktop}</strong><small>Visible on large screens</small></article>
        <article><span>Mobile</span><strong>{metrics.mobile}</strong><small>Visible in mobile menu</small></article>
      </section>

      <section className="admin-card">
        <div className="admin-orders-heading">
          <div><h2>Header Settings</h2><p>Manage the storefront identity, shortcuts, and main ordering action.</p></div>
          <div className="admin-heading-actions"><button className="admin-secondary-button" disabled={loading} onClick={() => void refresh()} type="button">{loading ? "Refreshing…" : "Refresh"}</button><button className="admin-primary-button" disabled={savingSettings} onClick={() => void saveSettings()} type="button">{savingSettings ? "Saving…" : "Save Header"}</button></div>
        </div>

        <div className="admin-header-preview" aria-label="Desktop header preview">
          <div className="admin-header-preview-brand">
            {header.logoUrl ? <span className="admin-header-preview-logo" style={{ backgroundImage: `url(${header.logoUrl})` }} /> : <span className="admin-header-preview-fallback">{header.displayName.charAt(0).toUpperCase()}</span>}
            <span><strong>{header.displayName}</strong><small>{header.locationLabel}</small></span>
          </div>
          <div className="admin-header-preview-nav">{previewItems.map((item) => <span key={item.key}>{item.label.en || item.label.de}</span>)}</div>
          <div className="admin-header-preview-actions">{header.languageSwitcherVisible ? <span>DE · EN</span> : null}{header.phoneShortcutVisible ? <span>☎</span> : null}{header.orderButton.isVisible ? <strong>{header.orderButton.label.en || header.orderButton.label.de}</strong> : null}</div>
        </div>

        <div className="admin-form-grid admin-header-settings-form">
          <label>Restaurant display name<input maxLength={120} onChange={(event) => setHeader({ ...header, displayName: event.target.value })} value={header.displayName} /></label>
          <label>Location label<input maxLength={80} onChange={(event) => setHeader({ ...header, locationLabel: event.target.value })} placeholder="Berlin" value={header.locationLabel} /></label>
          <label className="admin-form-wide">Logo URL<input onChange={(event) => setHeader({ ...header, logoUrl: event.target.value })} placeholder="https://cdn.example.com/logo.png" type="url" value={header.logoUrl} /></label>
          <label>Order button · German<input maxLength={80} onChange={(event) => setHeader({ ...header, orderButton: { ...header.orderButton, label: { ...header.orderButton.label, de: event.target.value } } })} value={header.orderButton.label.de} /></label>
          <label>Order button · English<input maxLength={80} onChange={(event) => setHeader({ ...header, orderButton: { ...header.orderButton, label: { ...header.orderButton.label, en: event.target.value } } })} value={header.orderButton.label.en} /></label>
        </div>
        <div className="admin-header-switches">
          <label className="admin-form-check"><input checked={header.orderButton.isVisible} onChange={(event) => setHeader({ ...header, orderButton: { ...header.orderButton, isVisible: event.target.checked } })} type="checkbox" />Show Order Now button</label>
          <label className="admin-form-check"><input checked={header.languageSwitcherVisible} onChange={(event) => setHeader({ ...header, languageSwitcherVisible: event.target.checked })} type="checkbox" />Show language switcher</label>
          <label className="admin-form-check"><input checked={header.phoneShortcutVisible} onChange={(event) => setHeader({ ...header, phoneShortcutVisible: event.target.checked })} type="checkbox" />Show phone shortcut</label>
        </div>
        <p className="admin-header-audit">Last saved {dateTime(header.updatedAt)} by {header.updatedBy.displayName}. Saved changes appear on the public website immediately.</p>
      </section>

      <section className="admin-card">
        <div className="admin-orders-heading">
          <div><h2>Navigation Links</h2><p>Control bilingual labels, destinations, order, and device visibility.</p></div>
          <button className="admin-primary-button" onClick={() => setEditor({ ...emptyEditor, displayOrder: String(header.navigationItems.length) })} type="button">Add Link</button>
        </div>
        <div className="admin-route-protection"><strong>Protected ordering route</strong><span>The Menu item can be renamed or reordered, but its key, `/menu` destination, and active state cannot be changed.</span></div>
        {error ? <p className="admin-orders-error" role="alert">{error}</p> : null}
        <div className="admin-table-wrap">
          <table className="admin-table admin-header-table">
            <thead><tr><th>Order</th><th>Labels</th><th>Destination</th><th>Desktop</th><th>Mobile</th><th>Status</th><th>Protection</th><th>Action</th></tr></thead>
            <tbody>{header.navigationItems.map((item) => (
              <tr key={item.key}>
                <td><strong>{item.displayOrder}</strong></td>
                <td><strong>DE · {item.label.de}</strong><small>EN · {item.label.en || "Falls back to German"}</small></td>
                <td><span>{item.url}</span><small>{/^https?:\/\//.test(item.url) ? "External link" : "Internal website link"}</small></td>
                <td><span className={`admin-toggle-button ${item.showDesktop ? "active" : ""}`}>{item.showDesktop ? "Visible" : "Hidden"}</span></td>
                <td><span className={`admin-toggle-button ${item.showMobile ? "active" : ""}`}>{item.showMobile ? "Visible" : "Hidden"}</span></td>
                <td><span className={`admin-content-state ${item.isActive ? "admin-content-state-live" : "admin-content-state-inactive"}`}>{item.isActive ? "Active" : "Inactive"}</span></td>
                <td>{item.isRequired ? <span className="admin-required-route">Required</span> : <small>Optional</small>}</td>
                <td><button className="admin-customer-view" onClick={() => setEditor(editorFor(item))} type="button">Edit</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>

      {editor ? (
        <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !savingNavigation) setEditor(null); }} role="presentation">
          <section aria-labelledby="navigation-editor-title" aria-modal="true" className="admin-modal" role="dialog">
            <header className="admin-modal-header"><div><h2 id="navigation-editor-title">{editor.originalKey ? "Edit navigation link" : "Add navigation link"}</h2><p>German is required; English falls back to German.</p></div><button aria-label="Close navigation editor" disabled={savingNavigation} onClick={() => setEditor(null)} type="button">×</button></header>
            <div className="admin-editor-form">
              <div className="admin-form-grid">
                <label>Stable key<input disabled={Boolean(editor.originalKey)} onChange={(event) => setEditor({ ...editor, key: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder="catering" value={editor.key} /></label>
                <label>Display order<input min="0" onChange={(event) => setEditor({ ...editor, displayOrder: event.target.value })} type="number" value={editor.displayOrder} /></label>
                <label>German label *<input maxLength={80} onChange={(event) => setEditor({ ...editor, de: event.target.value })} value={editor.de} /></label>
                <label>English label<input maxLength={80} onChange={(event) => setEditor({ ...editor, en: event.target.value })} placeholder="Falls back to German" value={editor.en} /></label>
                <label className="admin-form-wide">Destination *<input disabled={editor.isRequired} onChange={(event) => setEditor({ ...editor, url: event.target.value })} placeholder="/menu, #about, or https://example.com" value={editor.url} /></label>
              </div>
              <div className="admin-header-switches">
                <label className="admin-form-check"><input checked={editor.isRequired ? true : editor.isActive} disabled={editor.isRequired} onChange={(event) => setEditor({ ...editor, isActive: event.target.checked })} type="checkbox" />Active</label>
                <label className="admin-form-check"><input checked={editor.showDesktop} onChange={(event) => setEditor({ ...editor, showDesktop: event.target.checked })} type="checkbox" />Desktop</label>
                <label className="admin-form-check"><input checked={editor.showMobile} onChange={(event) => setEditor({ ...editor, showMobile: event.target.checked })} type="checkbox" />Mobile</label>
              </div>
              {editor.isRequired ? <div className="admin-route-protection"><strong>Required Menu link</strong><span>The destination and active state are locked by the backend.</span></div> : null}
              <div className="admin-modal-actions"><button className="admin-secondary-button" disabled={savingNavigation} onClick={() => setEditor(null)} type="button">Cancel</button><button className="admin-primary-button" disabled={savingNavigation || !editor.key || !editor.de.trim() || !editor.url.trim()} onClick={() => void saveNavigation()} type="button">{savingNavigation ? "Saving…" : "Save Link"}</button></div>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
