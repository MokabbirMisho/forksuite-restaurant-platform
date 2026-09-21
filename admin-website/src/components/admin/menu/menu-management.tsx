"use client";

import { useMemo, useState } from "react";

export type AdminCategory = {
  id: string;
  slug: string;
  name: { de: string; en: string };
  description: { de: string; en: string };
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
};

export type AdminProduct = {
  id: string;
  categoryId: string;
  slug: string;
  name: { de: string; en: string };
  description: { de: string; en: string };
  imageUrl: string;
  basePriceCents: number;
  visualTone: "ember" | "olive" | "sand" | "ink";
  dietaryLabels: ("vegetarian" | "vegan" | "halal" | "gluten-free" | "spicy")[];
  sizes: AdminProductOption[];
  extras: AdminProductOption[];
  optionCounts: { sizes: number; extras: number };
  displayOrder: number;
  isActive: boolean;
  isAvailable: boolean;
  isFeatured: boolean;
};

export type AdminProductOption = {
  key: string;
  name: { de: string; en: string };
  priceDeltaCents: number;
  isActive: boolean;
};

type Editor = { type: "category"; item?: AdminCategory } | { type: "product"; item?: AdminProduct } | { type: "options"; item: AdminProduct } | null;

function money(cents: number) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);
}

function slugify(value: string) {
  return value.toLowerCase().replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue").replaceAll("ß", "ss")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function MenuManagement({ initialCategories, initialProducts, initialError = "" }: {
  initialCategories: AdminCategory[];
  initialProducts: AdminProduct[];
  initialError?: string;
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [products, setProducts] = useState(initialProducts);
  const [tab, setTab] = useState<"categories" | "products" | "options">("products");
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState<Editor>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(initialError);

  const categoryById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) => [product.name.de, product.name.en, product.slug]
      .some((value) => value.toLowerCase().includes(query)));
  }, [products, search]);

  async function request<T>(path: string, method: "POST" | "PATCH", body: unknown) {
    const response = await fetch(path, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = (await response.json().catch(() => null)) as (T & { error?: { message?: string } }) | null;
    if (!response.ok || !payload) throw new Error(payload?.error?.message ?? "The menu change could not be saved.");
    return payload;
  }

  async function saveCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const current = editor?.type === "category" ? editor.item : undefined;
    const body = {
      ...(current ? {} : { slug: String(data.get("slug")) }),
      name: { de: String(data.get("nameDe")), en: String(data.get("nameEn")) },
      description: { de: String(data.get("descriptionDe")), en: String(data.get("descriptionEn")) },
      imageUrl: String(data.get("imageUrl")),
      displayOrder: Number(data.get("displayOrder")),
      isActive: data.get("isActive") === "on",
    };
    setSaving(true); setError("");
    try {
      const result = await request<{ category: AdminCategory }>(
        current ? `/api/menu/categories/${current.id}` : "/api/menu/categories",
        current ? "PATCH" : "POST",
        body,
      );
      setCategories((items) => current ? items.map((item) => item.id === current.id ? result.category : item) : [...items, result.category]);
      setEditor(null);
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "Category could not be saved."); }
    finally { setSaving(false); }
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const current = editor?.type === "product" ? editor.item : undefined;
    const body = {
      ...(current ? {} : { slug: String(data.get("slug")) }),
      categoryId: String(data.get("categoryId")),
      name: { de: String(data.get("nameDe")), en: String(data.get("nameEn")) },
      description: { de: String(data.get("descriptionDe")), en: String(data.get("descriptionEn")) },
      imageUrl: String(data.get("imageUrl")),
      basePriceCents: Math.round(Number(data.get("price")) * 100),
      visualTone: String(data.get("visualTone")),
      dietaryLabels: data.getAll("dietaryLabels").map(String),
      displayOrder: Number(data.get("displayOrder")),
      isActive: data.get("isActive") === "on",
      isAvailable: data.get("isAvailable") === "on",
      isFeatured: data.get("isFeatured") === "on",
    };
    setSaving(true); setError("");
    try {
      const result = await request<{ product: AdminProduct }>(
        current ? `/api/menu/products/${current.id}` : "/api/menu/products",
        current ? "PATCH" : "POST",
        body,
      );
      setProducts((items) => current ? items.map((item) => item.id === current.id ? result.product : item) : [...items, result.product]);
      setEditor(null);
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "Menu item could not be saved."); }
    finally { setSaving(false); }
  }

  async function saveOptions(product: AdminProduct, sizes: AdminProductOption[], extras: AdminProductOption[]) {
    setSaving(true); setError("");
    try {
      const result = await request<{ product: AdminProduct }>(`/api/menu/products/${product.id}/options`, "PATCH", { sizes, extras });
      setProducts((items) => items.map((item) => item.id === product.id ? result.product : item));
      setEditor(null);
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "Product options could not be saved."); }
    finally { setSaving(false); }
  }

  async function toggleCategory(category: AdminCategory) {
    setError("");
    try {
      const result = await request<{ category: AdminCategory }>(`/api/menu/categories/${category.id}`, "PATCH", { isActive: !category.isActive });
      setCategories((items) => items.map((item) => item.id === category.id ? result.category : item));
    } catch (toggleError) { setError(toggleError instanceof Error ? toggleError.message : "Category could not be updated."); }
  }

  async function toggleProduct(product: AdminProduct, field: "isActive" | "isAvailable") {
    setError("");
    try {
      const result = await request<{ product: AdminProduct }>(`/api/menu/products/${product.id}`, "PATCH", { [field]: !product[field] });
      setProducts((items) => items.map((item) => item.id === product.id ? result.product : item));
    } catch (toggleError) { setError(toggleError instanceof Error ? toggleError.message : "Menu item could not be updated."); }
  }

  return (
    <div className="admin-menu-stack">
      <section className="admin-menu-metrics">
        <article><span>Categories</span><strong>{categories.length}</strong><small>{categories.filter((item) => item.isActive).length} active</small></article>
        <article><span>Menu Items</span><strong>{products.length}</strong><small>{products.filter((item) => item.isActive).length} visible</small></article>
        <article><span>Available</span><strong>{products.filter((item) => item.isAvailable && item.isActive).length}</strong><small>Can be ordered now</small></article>
        <article><span>Featured</span><strong>{products.filter((item) => item.isFeatured).length}</strong><small>Highlighted products</small></article>
      </section>

      <section className="admin-card">
        <div className="admin-orders-heading"><div><h2>Menu Management</h2><p>Manage bilingual categories, items, pricing, and availability.</p></div><button className="admin-primary-button" onClick={() => setEditor(tab === "categories" ? { type: "category" } : { type: "product" })} type="button" disabled={tab === "options"}>+ Add {tab === "categories" ? "Category" : "Menu Item"}</button></div>
        <div className="admin-orders-toolbar">
          <div className="admin-order-tabs" role="tablist" aria-label="Menu management views">
            <button className={tab === "categories" ? "active" : ""} onClick={() => setTab("categories")} role="tab" type="button">Menu Categories</button>
            <button className={tab === "products" ? "active" : ""} onClick={() => setTab("products")} role="tab" type="button">Menu Items</button>
            <button className={tab === "options" ? "active" : ""} onClick={() => setTab("options")} role="tab" type="button">Product Options</button>
          </div>
          {tab === "products" ? <input aria-label="Search menu items" onChange={(event) => setSearch(event.target.value)} placeholder="Search menu items..." type="search" value={search} /> : null}
        </div>
        {error ? <p className="admin-orders-error" role="alert">{error}</p> : null}

        {tab === "categories" ? (
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Category Name</th><th>URL Slug</th><th>Items</th><th>Status</th><th>Actions</th></tr></thead><tbody>{categories.map((category) => <tr key={category.id}><td>{category.displayOrder}</td><td><strong>{category.name.de}</strong><small>{category.name.en || "No English translation"}</small></td><td>{category.slug}</td><td>{products.filter((product) => product.categoryId === category.id).length}</td><td><span className={`admin-status-pill ${category.isActive ? "admin-status-delivered" : "admin-status-cancelled"}`}>{category.isActive ? "Active" : "Hidden"}</span></td><td><button className="admin-text-action" onClick={() => setEditor({ type: "category", item: category })} type="button">Edit</button><button className="admin-danger-action" onClick={() => void toggleCategory(category)} type="button">{category.isActive ? "Hide" : "Activate"}</button></td></tr>)}</tbody></table></div>
        ) : null}

        {tab === "products" ? (
          <div className="admin-table-wrap"><table className="admin-table admin-menu-table"><thead><tr><th>Item</th><th>Category</th><th>Price</th><th>Options</th><th>Availability</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>{visibleProducts.map((product) => <tr key={product.id}><td><strong>{product.name.de}</strong><small>{product.name.en || product.slug}</small></td><td>{categoryById.get(product.categoryId)?.name.de ?? "Unknown"}</td><td><strong>{money(product.basePriceCents)}</strong></td><td>{product.optionCounts.sizes} sizes · {product.optionCounts.extras} extras</td><td><button className={`admin-toggle-button ${product.isAvailable ? "active" : ""}`} onClick={() => void toggleProduct(product, "isAvailable")} type="button">{product.isAvailable ? "Available" : "Sold out"}</button></td><td><button className={`admin-toggle-button ${product.isActive ? "active" : ""}`} onClick={() => void toggleProduct(product, "isActive")} type="button">{product.isActive ? "Visible" : "Hidden"}</button></td><td><button className="admin-text-action" onClick={() => setEditor({ type: "product", item: product })} type="button">Edit</button></td></tr>)}</tbody></table></div>
        ) : null}

        {tab === "options" ? <div className="admin-table-wrap"><table className="admin-table admin-menu-table"><thead><tr><th>Menu Item</th><th>Base Price</th><th>Sizes</th><th>Extras</th><th>Active Options</th><th>Actions</th></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td><strong>{product.name.de}</strong><small>{product.name.en || product.slug}</small></td><td>{money(product.basePriceCents)}</td><td>{product.sizes.length}</td><td>{product.extras.length}</td><td>{[...product.sizes, ...product.extras].filter((option) => option.isActive).length}</td><td><button className="admin-text-action" onClick={() => setEditor({ type: "options", item: product })} type="button">Manage Options</button></td></tr>)}</tbody></table></div> : null}
      </section>

      {editor ? <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditor(null); }}><section aria-modal="true" className={`admin-modal ${editor.type === "options" ? "admin-modal-wide" : ""}`} role="dialog"><div className="admin-modal-header"><div><h2>{editor.type === "options" ? `Product Options — ${editor.item.name.de}` : `${editor.item ? "Edit" : "Add"} ${editor.type === "category" ? "Category" : "Menu Item"}`}</h2><p>{editor.type === "options" ? "Sizes allow one selection; extras allow multiple selections." : "German is required; English remains available for the language switcher."}</p></div><button aria-label="Close" onClick={() => setEditor(null)} type="button">×</button></div>{editor.type === "category" ? <CategoryForm category={editor.item} onSubmit={saveCategory} saving={saving} /> : editor.type === "product" ? <ProductForm categories={categories.filter((item) => item.isActive || item.id === editor.item?.categoryId)} product={editor.item} onSubmit={saveProduct} saving={saving} /> : <OptionsForm onSave={(sizes, extras) => void saveOptions(editor.item, sizes, extras)} product={editor.item} saving={saving} />}</section></div> : null}
    </div>
  );
}

function CategoryForm({ category, onSubmit, saving }: { category?: AdminCategory; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void; saving: boolean }) {
  return <form className="admin-editor-form" onSubmit={onSubmit}><div className="admin-form-grid"><label>German name<input defaultValue={category?.name.de} name="nameDe" onBlur={(event) => { const form = event.currentTarget.form; const slug = form?.elements.namedItem("slug") as HTMLInputElement | null; if (slug && !slug.value) slug.value = slugify(event.currentTarget.value); }} required /></label><label>English name<input defaultValue={category?.name.en} name="nameEn" /></label>{!category ? <label>URL slug<input name="slug" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required /></label> : null}<label>Display order<input defaultValue={category?.displayOrder ?? 0} min="0" name="displayOrder" required type="number" /></label><label className="admin-form-wide">German description<textarea defaultValue={category?.description.de} name="descriptionDe" /></label><label className="admin-form-wide">English description<textarea defaultValue={category?.description.en} name="descriptionEn" /></label><label className="admin-form-wide">Image URL<input defaultValue={category?.imageUrl} name="imageUrl" type="url" /></label></div><label className="admin-form-check"><input defaultChecked={category?.isActive ?? true} name="isActive" type="checkbox" /> Active on sales website</label><div className="admin-modal-actions"><button className="admin-primary-button" disabled={saving} type="submit">{saving ? "Saving…" : "Save Category"}</button></div></form>;
}

function ProductForm({ categories, product, onSubmit, saving }: { categories: AdminCategory[]; product?: AdminProduct; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void; saving: boolean }) {
  const labels = ["vegetarian", "vegan", "halal", "gluten-free", "spicy"] as const;
  return <form className="admin-editor-form" onSubmit={onSubmit}><div className="admin-form-grid"><label>German name<input defaultValue={product?.name.de} name="nameDe" onBlur={(event) => { const form = event.currentTarget.form; const slug = form?.elements.namedItem("slug") as HTMLInputElement | null; if (slug && !slug.value) slug.value = slugify(event.currentTarget.value); }} required /></label><label>English name<input defaultValue={product?.name.en} name="nameEn" /></label>{!product ? <label>URL slug<input name="slug" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required /></label> : null}<label>Category<select defaultValue={product?.categoryId} name="categoryId" required><option value="">Select category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name.de}</option>)}</select></label><label>Price (€)<input defaultValue={product ? (product.basePriceCents / 100).toFixed(2) : "0.00"} min="0" name="price" required step="0.01" type="number" /></label><label>Display order<input defaultValue={product?.displayOrder ?? 0} min="0" name="displayOrder" required type="number" /></label><label>Visual tone<select defaultValue={product?.visualTone ?? "sand"} name="visualTone"><option value="sand">Sand</option><option value="ember">Ember</option><option value="olive">Olive</option><option value="ink">Ink</option></select></label><label className="admin-form-wide">German description<textarea defaultValue={product?.description.de} name="descriptionDe" required /></label><label className="admin-form-wide">English description<textarea defaultValue={product?.description.en} name="descriptionEn" /></label><label className="admin-form-wide">Image URL<input defaultValue={product?.imageUrl} name="imageUrl" type="url" /></label></div><fieldset className="admin-dietary-field"><legend>Dietary labels</legend>{labels.map((label) => <label key={label}><input defaultChecked={product?.dietaryLabels.includes(label)} name="dietaryLabels" type="checkbox" value={label} /> {label}</label>)}</fieldset><div className="admin-form-check-row"><label className="admin-form-check"><input defaultChecked={product?.isActive ?? true} name="isActive" type="checkbox" /> Visible</label><label className="admin-form-check"><input defaultChecked={product?.isAvailable ?? true} name="isAvailable" type="checkbox" /> Available</label><label className="admin-form-check"><input defaultChecked={product?.isFeatured ?? false} name="isFeatured" type="checkbox" /> Featured</label></div><div className="admin-modal-actions"><button className="admin-primary-button" disabled={saving || categories.length === 0} type="submit">{saving ? "Saving…" : "Save Menu Item"}</button></div></form>;
}

function OptionsForm({ product, onSave, saving }: { product: AdminProduct; onSave: (sizes: AdminProductOption[], extras: AdminProductOption[]) => void; saving: boolean }) {
  const [sizes, setSizes] = useState(product.sizes);
  const [extras, setExtras] = useState(product.extras);
  const originalKeys = useMemo(() => new Set([...product.sizes, ...product.extras].map((option) => option.key)), [product]);

  function section(title: string, kind: "sizes" | "extras", options: AdminProductOption[], setOptions: React.Dispatch<React.SetStateAction<AdminProductOption[]>>) {
    return <div className="admin-option-section"><div className="admin-option-heading"><div><h3>{title}</h3><p>{kind === "sizes" ? "Customer selects at most one size." : "Customer can select multiple extras."}</p></div><button className="admin-secondary-button" onClick={() => setOptions((items) => [...items, { key: "", name: { de: "", en: "" }, priceDeltaCents: 0, isActive: true }])} type="button">+ Add {kind === "sizes" ? "Size" : "Extra"}</button></div>{options.length ? <div className="admin-option-list">{options.map((option, index) => { const existing = originalKeys.has(option.key); return <div className="admin-option-row" key={`${kind}-${index}`}><label>Key<input disabled={existing} onChange={(event) => setOptions((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, key: slugify(event.target.value) } : item))} placeholder="e.g. large" required value={option.key} /></label><label>German name<input onChange={(event) => setOptions((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, name: { ...item.name, de: event.target.value } } : item))} required value={option.name.de} /></label><label>English name<input onChange={(event) => setOptions((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, name: { ...item.name, en: event.target.value } } : item))} value={option.name.en} /></label><label>Additional price (€)<input min="0" onChange={(event) => setOptions((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, priceDeltaCents: Math.round(Number(event.target.value) * 100) } : item))} step="0.01" type="number" value={(option.priceDeltaCents / 100).toFixed(2)} /></label><label className="admin-form-check"><input checked={option.isActive} onChange={(event) => setOptions((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, isActive: event.target.checked } : item))} type="checkbox" /> Active</label>{!existing ? <button aria-label="Remove unsaved option" className="admin-option-remove" onClick={() => setOptions((items) => items.filter((_, itemIndex) => itemIndex !== index))} type="button">×</button> : null}</div>; })}</div> : <div className="admin-options-empty">No {kind} configured.</div>}</div>;
  }

  const valid = [...sizes, ...extras].every((option) => option.key && option.name.de && option.priceDeltaCents >= 0)
    && new Set(sizes.map((option) => option.key)).size === sizes.length
    && new Set(extras.map((option) => option.key)).size === extras.length;

  return <div className="admin-editor-form">{section("Sizes", "sizes", sizes, setSizes)}{section("Extras", "extras", extras, setExtras)}<div className="admin-modal-actions"><button className="admin-primary-button" disabled={saving || !valid} onClick={() => onSave(sizes, extras)} type="button">{saving ? "Saving…" : "Save Product Options"}</button></div></div>;
}
