"use client";

import { LoadingRows } from "@/components/status/loading-rows";
import { useLocalList } from "@/lib/use-local-list";
import { CollectionPaginationControls, NameSort } from "@/components/dashboard/collection-list-controls";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowLeft, Check, ChevronDown, Eye, ImagePlus, Leaf, LoaderCircle,
  Pencil, Plus, RefreshCw, Search, Trash2, X,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { useConfirmAction } from "@/components/confirm-action";

type WasteCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string | null;
  pricePerKg: number | null;
  priceCurrency: string | null;
  acceptedWaste: string[];
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

type CategoryForm = { name: string; description: string; pricePerKg: string; isActive: boolean; imageUrl: string; imageFile: File | null };
const blankForm: CategoryForm = { name: "", description: "", pricePerKg: "", isActive: true, imageUrl: "", imageFile: null };

function formatPrice(category: WasteCategory) {
  if (category.pricePerKg === null) return "No price set";
  return `${category.priceCurrency || "BDT"} ${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(category.pricePerKg)} / kg`;
}

function dateLabel(value: string | null) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not recorded" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export function AdminWasteCategories() {
  const confirmAction = useConfirmAction();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<WasteCategory | null>(null);
  const [selected, setSelected] = useState<WasteCategory | null>(null);
  const [form, setForm] = useState<CategoryForm>(blankForm);
  const [previewUrl, setPreviewUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const editFormRef = useRef<HTMLElement>(null);
  const shouldScrollToEditRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch("/api/admin/categories", { signal: controller.signal }).then(async (response) => {
      const payload = await response.json() as { categories?: WasteCategory[]; message?: string };
      if (!response.ok) throw new Error(payload.message || "Categories could not be loaded.");
      if (!controller.signal.aborted) { setCategories(payload.categories ?? []); setError(""); }
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Categories could not be loaded.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [reloadKey]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    if (!isFormOpen || !editing || !shouldScrollToEditRef.current) return;
    shouldScrollToEditRef.current = false;
    const frame = requestAnimationFrame(() => {
      editFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      editFormRef.current?.querySelector<HTMLInputElement>('input:not([type="file"])')?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [editing, isFormOpen]);

  const visibleCategories = useMemo(() => categories.filter((category) => {
    const matchesText = `${category.name} ${category.description}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesStatus = filter === "all" || (filter === "active" ? category.isActive : !category.isActive);
    return matchesText && matchesStatus;
  }), [categories, filter, query]);
  const categoryList = useLocalList(visibleCategories, (category) => category.name);

  function openCreate() {
    setEditing(null); setForm(blankForm); setPreviewUrl(""); setIsFormOpen(true); setSelected(null);
  }

  function openEdit(category: WasteCategory) {
    shouldScrollToEditRef.current = true;
    setEditing(category);
    setPreviewUrl("");
    setForm({ name: category.name, description: category.description, pricePerKg: category.pricePerKg?.toString() ?? "", isActive: category.isActive, imageUrl: category.imageUrl ?? "", imageFile: null });
    setIsFormOpen(true); setSelected(null);
  }

  function updateField<K extends keyof CategoryForm>(key: K, value: CategoryForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    if (!(["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
      toast.error("Choose a JPEG, PNG, or WebP image."); event.target.value = ""; return;
    }
    if (file.size > 20 * 1024 * 1024) {
      toast.error("The image must be 20 MB or smaller."); event.target.value = ""; return;
    }
    setForm((current) => ({ ...current, imageFile: file, imageUrl: "" }));
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim() || !form.description.trim() || form.pricePerKg === "") {
      toast.error("Complete the category name, description, and price."); return;
    }
    const price = Number(form.pricePerKg);
    if (!Number.isFinite(price) || price < 0 || price > 1_000_000) {
      toast.error("Enter a price between 0 and 1,000,000 per kilogram."); return;
    }
    if (!editing && !form.imageFile && !form.imageUrl.trim()) {
      toast.error("Upload a category image or enter an image URL."); return;
    }
    const body = new FormData();
    body.set("name", form.name.trim());
    body.set("description", form.description.trim());
    body.set("pricePerKg", form.pricePerKg);
    body.set("isActive", String(form.isActive));
    if (form.imageUrl.trim()) body.set("imageUrl", form.imageUrl.trim());
    if (form.imageFile) body.set("categoryImage", form.imageFile);
    setSaving(true);
    try {
      const response = await apiFetch(editing ? `/api/admin/categories/${encodeURIComponent(editing.id)}` : "/api/admin/categories", {
        method: editing ? "PUT" : "POST", body,
      });
      const payload = await response.json() as { category?: WasteCategory; message?: string };
      if (!response.ok || !payload.category) throw new Error(payload.message || "Category could not be saved.");
      setCategories((current) => editing
        ? current.map((item) => item.id === payload.category?.id ? payload.category! : item)
        : [...current, payload.category!].sort((a, b) => a.name.localeCompare(b.name)));
      setIsFormOpen(false); setEditing(null); setForm(blankForm); setPreviewUrl("");
      toast.success(payload.message || (editing ? "Category updated." : "Category created."));
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Category could not be saved.");
    } finally { setSaving(false); }
  }

  async function removeCategory(category: WasteCategory) {
    const confirmed = await confirmAction({ title: `Remove ${category.name}?`, description: "Categories already used by collection requests will be deactivated instead of deleted.", confirmLabel: "Remove category" });
    if (!confirmed) return;
    setBusyId(category.id);
    try {
      const response = await apiFetch(`/api/admin/categories/${encodeURIComponent(category.id)}`, { method: "DELETE" });
      const payload = await response.json() as { message?: string; deactivated?: boolean };
      if (!response.ok) throw new Error(payload.message || "Category could not be removed.");
      if (payload.deactivated) {
        setCategories((current) => current.map((item) => item.id === category.id ? { ...item, isActive: false } : item));
      } else {
        setCategories((current) => current.filter((item) => item.id !== category.id));
      }
      if (selected?.id === category.id) setSelected(null);
      toast.success(payload.message || "Category removed.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Category could not be removed.");
    } finally { setBusyId(""); }
  }

  async function toggleStatus(category: WasteCategory) {
    setBusyId(category.id);
    const body = new FormData();
    body.set("name", category.name); body.set("description", category.description);
    body.set("pricePerKg", category.pricePerKg?.toString() ?? ""); body.set("isActive", String(!category.isActive));
    try {
      const response = await apiFetch(`/api/admin/categories/${encodeURIComponent(category.id)}`, { method: "PUT", body });
      const payload = await response.json() as { category?: WasteCategory; message?: string };
      if (!response.ok || !payload.category) throw new Error(payload.message || "Category status could not be updated.");
      setCategories((current) => current.map((item) => item.id === category.id ? payload.category! : item));
      if (selected?.id === category.id) setSelected(payload.category);
      toast.success(`Category ${payload.category.isActive ? "activated" : "deactivated"}.`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Category status could not be updated.");
    } finally { setBusyId(""); }
  }

  return (
    <main className="dashboard-page operator-workflow-page admin-category-page">
      <div className="dashboard-shell operator-workflow-shell admin-category-shell">
        <Link className="request-back-link" href="/admin/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Admin dashboard</Link>
        <header className="operator-workflow-heading admin-category-heading">
          <div><span className="dashboard-eyebrow"><Leaf size={15} aria-hidden="true" /> ADMIN WORKSPACE · COLLECTION SETUP</span><h1>Waste categories.</h1><p className="dashboard-description">Manage the materials people can book, the images they see and the current collection price for each kilogram.</p></div>
          <button className="operator-submit-button" type="button" onClick={openCreate}><Plus size={16} aria-hidden="true" /> Add category</button>
        </header>

        <section className="admin-category-toolbar" aria-label="Category filters">
          <label className="admin-category-search"><Search size={17} aria-hidden="true" /><input value={query} onChange={(event) => { setQuery(event.target.value); categoryList.resetPage(); }} placeholder="Search categories" aria-label="Search categories" /></label>
          <label className="admin-category-filter"><span>Status</span><select value={filter} onChange={(event) => { setFilter(event.target.value as typeof filter); categoryList.resetPage(); }}><option value="all">All categories</option><option value="active">Active only</option><option value="inactive">Inactive only</option></select><ChevronDown size={14} aria-hidden="true" /></label>
          <span className="admin-category-count">{visibleCategories.length} {visibleCategories.length === 1 ? "category" : "categories"}</span>
        </section>

        {error && <div className="request-form-error" role="alert">{error}<button type="button" onClick={() => { setLoading(true); setReloadKey((value) => value + 1); }}><RefreshCw size={14} aria-hidden="true" /> Try again</button></div>}

        {isFormOpen && <section ref={editFormRef} className="operator-workflow-card admin-category-form-card" aria-labelledby="admin-category-form-title">
          <header className="operator-workflow-card-heading"><div><span>{editing ? "EDIT CATEGORY" : "NEW COLLECTION MATERIAL"}</span><h2 id="admin-category-form-title">{editing ? "Update category details" : "Create a waste category"}</h2></div><button className="admin-category-icon-button" type="button" aria-label="Close category form" onClick={() => { setIsFormOpen(false); setEditing(null); }}><X size={18} aria-hidden="true" /></button></header>
          <form className="admin-category-form" onSubmit={submitForm}>
            <label>Category name<input value={form.name} onChange={(event) => updateField("name", event.target.value)} maxLength={80} required placeholder="e.g. Recyclable plastic" /></label>
            <label>Price per kg<div className="admin-category-price-input"><span>BDT</span><input type="number" value={form.pricePerKg} onChange={(event) => updateField("pricePerKg", event.target.value)} min="0" max="1000000" step="0.01" required placeholder="0.00" /></div></label>
            <label className="admin-category-description-field">Description<textarea value={form.description} onChange={(event) => updateField("description", event.target.value)} maxLength={1200} rows={3} required placeholder="Describe what belongs in this category." /></label>
            <div className="admin-category-image-field">
              <span className="admin-category-label">Category image</span>
              <label className="admin-category-upload"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} /><span>{form.imageFile ? <Check size={17} aria-hidden="true" /> : <ImagePlus size={18} aria-hidden="true" />}</span><strong>{form.imageFile?.name || "Choose an image from this device"}</strong><small>JPEG, PNG or WebP · up to 20 MB {editing ? "· leave empty to keep current image" : ""}</small></label>
              <div className="admin-category-image-or"><span />or use an image URL<span /></div>
              <input className="admin-category-url-input" type="url" value={form.imageUrl} onChange={(event) => { updateField("imageUrl", event.target.value); if (event.target.value) { updateField("imageFile", null); setPreviewUrl(""); } }} placeholder="https://example.com/category.jpg" aria-label="Category image URL" />
              {(previewUrl || (editing?.imageUrl && !form.imageFile)) && <div className="admin-category-preview"><Image src={previewUrl || editing?.imageUrl || ""} alt="Category preview" fill unoptimized sizes="220px" /><span>Image preview</span></div>}
            </div>
            <label className="admin-category-status-toggle"><span><strong>Available for new requests</strong><small>Inactive categories are hidden from Customer pickup forms.</small></span><input type="checkbox" checked={form.isActive} onChange={(event) => updateField("isActive", event.target.checked)} /><i aria-hidden="true" /></label>
            <footer className="admin-category-form-footer"><button className="admin-category-cancel" type="button" disabled={saving} onClick={() => { setIsFormOpen(false); setEditing(null); }}>Cancel</button><button className="operator-submit-button" type="submit" disabled={saving}>{saving ? <LoaderCircle className="admin-category-spinner" size={16} aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}{saving ? form.imageFile ? "Uploading image…" : "Saving…" : editing ? "Save changes" : "Create category"}</button></footer>
          </form>
        </section>}

        {!loading && categoryList.pagination.total > 0 && <div className="local-list-controls"><NameSort value={categoryList.sort} onChange={categoryList.changeSort} /><CollectionPaginationControls pagination={categoryList.pagination} onPage={categoryList.changePage} onLimit={categoryList.changeLimit} /></div>}
        {loading ? <LoadingRows label="Loading waste categories" /> : visibleCategories.length ? <section className="admin-category-grid" aria-label="Waste categories">
          {categoryList.items.map((category) => <article className="admin-category-card" key={category.id}>
            <div className="admin-category-card-image">{category.imageUrl ? <Image src={category.imageUrl} alt={category.name} fill unoptimized sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 340px" /> : <span><ImagePlus size={27} aria-hidden="true" /></span>}<span className={`admin-category-badge ${category.isActive ? "active" : "inactive"}`}><i />{category.isActive ? "Active" : "Inactive"}</span></div>
            <div className="admin-category-card-body"><div className="admin-category-card-title"><div><span>CATEGORY · {category.slug}</span><h2>{category.name}</h2></div><strong>{formatPrice(category)}</strong></div><p>{category.description || "No category description has been added yet."}</p>
              <div className="admin-category-card-actions"><button type="button" onClick={() => setSelected(category)}><Eye size={15} aria-hidden="true" /> Details</button><button type="button" onClick={() => openEdit(category)}><Pencil size={15} aria-hidden="true" /> Edit</button><button type="button" onClick={() => void toggleStatus(category)} disabled={busyId === category.id}><span className={`admin-category-toggle-dot ${category.isActive ? "active" : ""}`} />{category.isActive ? "Deactivate" : "Activate"}</button><button className="danger" type="button" onClick={() => void removeCategory(category)} disabled={busyId === category.id} aria-label={`Delete or deactivate ${category.name}`}><Trash2 size={15} aria-hidden="true" /></button></div>
            </div>
          </article>)}
        </section> : <section className="operator-recycling-empty admin-category-empty"><span><ImagePlus size={22} aria-hidden="true" /></span><h2>{categories.length ? "No categories match these filters" : "Start with your first category"}</h2><p>{categories.length ? "Try another search or status filter." : "Add a category to make it available to Customers when active."}</p>{!categories.length && <button className="operator-submit-button" type="button" onClick={openCreate}><Plus size={15} aria-hidden="true" /> Add category</button>}</section>}
      </div>

      {selected && <div className="admin-category-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className="admin-category-modal" role="dialog" aria-modal="true" aria-labelledby="admin-category-details-title"><button className="admin-category-modal-close" type="button" onClick={() => setSelected(null)} aria-label="Close category details"><X size={18} aria-hidden="true" /></button><div className="admin-category-modal-image">{selected.imageUrl ? <Image src={selected.imageUrl} alt={selected.name} fill unoptimized sizes="500px" /> : <span><ImagePlus size={30} aria-hidden="true" /></span>}</div><div className="admin-category-modal-body"><span className={`admin-category-badge ${selected.isActive ? "active" : "inactive"}`}><i />{selected.isActive ? "Available for collection" : "Inactive"}</span><h2 id="admin-category-details-title">{selected.name}</h2><p>{selected.description || "No description provided."}</p><dl><div><dt>Collection rate</dt><dd>{formatPrice(selected)}</dd></div><div><dt>Added</dt><dd>{dateLabel(selected.createdAt)}</dd></div><div><dt>Last updated</dt><dd>{dateLabel(selected.updatedAt)}</dd></div><div><dt>Accepted examples</dt><dd>{selected.acceptedWaste?.length ? selected.acceptedWaste.join(", ") : "No examples listed"}</dd></div></dl><div className="admin-category-modal-actions"><button className="admin-category-cancel" type="button" onClick={() => setSelected(null)}>Close</button><button className="operator-submit-button" type="button" onClick={() => openEdit(selected)}><Pencil size={15} aria-hidden="true" /> Edit category</button></div></div></section></div>}
    </main>
  );
}
