"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Check, Eye, LoaderCircle, MapPin, MapPinned, Pencil, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { useLocalList } from "@/lib/use-local-list";
import { CollectionPaginationControls, NameSort } from "@/components/dashboard/collection-list-controls";
import { useConfirmAction } from "@/components/confirm-action";

type ServiceArea = { id: string; name: string; city: string; description: string; isActive: boolean; createdAt: string | null; updatedAt: string | null };
type AreaForm = { name: string; city: string; description: string; isActive: boolean };
const emptyForm: AreaForm = { name: "", city: "", description: "", isActive: true };
type AreaModal = "create" | "edit" | "details" | null;

function dateText(value: string | null) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not recorded" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export function AdminServiceAreas() {
  const confirmAction = useConfirmAction();
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [modal, setModal] = useState<AreaModal>(null);
  const [selected, setSelected] = useState<ServiceArea | null>(null);
  const [form, setForm] = useState<AreaForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [portalReady, setPortalReady] = useState(false);
  const areaToolbarRef = useRef<HTMLElement>(null);

  useEffect(() => setPortalReady(true), []);

  useEffect(() => {
    if (!modal) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [modal]);

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch("/api/admin/areas", { signal: controller.signal }).then(async (response) => {
      const payload = await response.json() as { areas?: ServiceArea[]; message?: string };
      if (!response.ok) throw new Error(payload.message || "Service areas could not be loaded.");
      if (!controller.signal.aborted) { setAreas(payload.areas ?? []); setError(""); }
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Service areas could not be loaded.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [reload]);

  const visibleAreas = useMemo(() => areas.filter((area) => {
    const textMatches = `${area.name} ${area.city} ${area.description}`.toLowerCase().includes(query.trim().toLowerCase());
    const statusMatches = statusFilter === "all" || (statusFilter === "active" ? area.isActive : !area.isActive);
    return textMatches && statusMatches;
  }), [areas, query, statusFilter]);
  const areaList = useLocalList(visibleAreas, (area) => area.name);
  const activeCount = areas.filter((area) => area.isActive).length;

  function openCreate() { setSelected(null); setForm(emptyForm); setModal("create"); }
  function openEdit(area: ServiceArea) { setSelected(area); setForm({ name: area.name, city: area.city, description: area.description, isActive: area.isActive }); setModal("edit"); }
  function closeModal() { setModal(null); setSelected(null); setForm(emptyForm); }

  async function saveArea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.name.trim().length < 2 || form.city.trim().length < 2 || !form.description.trim()) {
      toast.error("Complete the area name, city or district, and description."); return;
    }
    setSaving(true);
    try {
      const isEditing = modal === "edit" && selected !== null;
      const response = await apiFetch(isEditing ? `/api/admin/areas/${encodeURIComponent(selected.id)}` : "/api/admin/areas", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name.trim(), city: form.city.trim(), description: form.description.trim(), isActive: form.isActive }),
      });
      const payload = await response.json() as { area?: ServiceArea; message?: string };
      if (!response.ok || !payload.area) throw new Error(payload.message || "Service area could not be saved.");
      setAreas((current) => isEditing
        ? current.map((area) => area.id === payload.area?.id ? payload.area! : area).sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name))
        : [...current, payload.area!].sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name)));
      toast.success(payload.message || (isEditing ? "Service area updated." : "Service area created."));
      closeModal();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Service area could not be saved."); }
    finally { setSaving(false); }
  }

  async function toggleStatus(area: ServiceArea) {
    setBusyId(area.id);
    try {
      const response = await apiFetch(`/api/admin/areas/${encodeURIComponent(area.id)}/status`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !area.isActive }),
      });
      const payload = await response.json() as { area?: ServiceArea; message?: string };
      if (!response.ok || !payload.area) throw new Error(payload.message || "Area status could not be updated.");
      setAreas((current) => current.map((item) => item.id === area.id ? payload.area! : item));
      if (selected?.id === area.id) setSelected(payload.area);
      toast.success(payload.message || "Service area status updated.");
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Area status could not be updated."); }
    finally { setBusyId(""); }
  }

  async function removeArea(area: ServiceArea) {
    if (!await confirmAction({ title: `Remove ${area.name}, ${area.city}?`, description: "Areas linked to existing requests will be deactivated instead of deleted.", confirmLabel: "Remove area" })) return;
    setBusyId(area.id);
    try {
      const response = await apiFetch(`/api/admin/areas/${encodeURIComponent(area.id)}`, { method: "DELETE" });
      const payload = await response.json() as { message?: string; deactivated?: boolean };
      if (!response.ok) throw new Error(payload.message || "Service area could not be removed.");
      if (payload.deactivated) setAreas((current) => current.map((item) => item.id === area.id ? { ...item, isActive: false } : item));
      else setAreas((current) => current.filter((item) => item.id !== area.id));
      if (selected?.id === area.id) closeModal();
      toast.success(payload.message || "Service area removed.");
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Service area could not be removed."); }
    finally { setBusyId(""); }
  }

  const stats = [
    { label: "Service areas", value: areas.length, note: "Across all cities and districts", icon: MapPinned, filter: "all" as const },
    { label: "Active areas", value: activeCount, note: "Available for new pickups", icon: Check, filter: "active" as const },
    { label: "Inactive areas", value: areas.length - activeCount, note: "Hidden from Customer requests", icon: MapPin, filter: "inactive" as const },
  ];

  return (
    <>
    <main className="dashboard-page operator-workflow-page admin-areas-page">
      <div className="dashboard-shell admin-areas-shell">
        <Link className="request-back-link" href="/admin/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Admin dashboard</Link>
        <header className="operator-workflow-heading admin-areas-heading"><div><span className="dashboard-eyebrow"><MapPinned size={15} aria-hidden="true" /> ADMIN WORKSPACE · PICKUP COVERAGE</span><h1>Collection areas.</h1><p className="dashboard-description">Choose where pickups are available. Customers can only select service areas that are active.</p></div><button className="admin-area-primary-button" type="button" onClick={openCreate}><Plus size={16} aria-hidden="true" /> Add service area</button></header>

        <section className="admin-area-stats" aria-label="Service area summary">{stats.map(({ label, value, note, icon: Icon, filter }) => <button className="operator-stat-card admin-area-stat" key={label} type="button" aria-pressed={statusFilter === filter} aria-label={`Show ${label.toLowerCase()}: ${value}`} onClick={() => { setStatusFilter(filter); areaList.resetPage(); window.requestAnimationFrame(() => areaToolbarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })); }}><span className="operator-stat-icon green"><Icon size={18} aria-hidden="true" /></span><p>{label}</p><strong>{new Intl.NumberFormat().format(value)}</strong><small>{note}</small></button>)}</section>

        <section ref={areaToolbarRef} className="admin-area-toolbar" aria-label="Service area filters"><label><Search size={16} aria-hidden="true" /><input value={query} onChange={(event) => { setQuery(event.target.value); areaList.resetPage(); }} placeholder="Search area, city or district" aria-label="Search service areas" /></label><select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value as typeof statusFilter); areaList.resetPage(); }} aria-label="Filter service areas by status"><option value="all">All areas</option><option value="active">Active</option><option value="inactive">Inactive</option></select><span>{visibleAreas.length} shown</span></section>

        {error && <div className="request-form-error" role="alert">{error}<button type="button" onClick={() => { setLoading(true); setReload((value) => value + 1); }}><RefreshCw size={14} aria-hidden="true" /> Try again</button></div>}
        {!loading && areaList.pagination.total > 0 && <div className="local-list-controls"><NameSort value={areaList.sort} onChange={areaList.changeSort} /><CollectionPaginationControls pagination={areaList.pagination} onPage={areaList.changePage} onLimit={areaList.changeLimit} /></div>}
        {loading ? <div className="requests-empty" role="status"><span className="request-spinner" />Loading collection areas…</div> : visibleAreas.length ? <section className="admin-area-grid" aria-label="Service areas">
          {areaList.items.map((area) => <article className="admin-area-card" key={area.id}><header><span className="admin-area-pin"><MapPin size={19} aria-hidden="true" /></span><span className={`admin-area-status ${area.isActive ? "active" : "inactive"}`}><i />{area.isActive ? "Active" : "Inactive"}</span></header><div className="admin-area-card-copy"><span>SERVICE AREA</span><h2>{area.name}</h2><p><MapPin size={14} aria-hidden="true" />{area.city}</p><p className="admin-area-description">{area.description}</p></div><footer className="admin-area-card-actions"><button type="button" onClick={() => { setSelected(area); setModal("details"); }}><Eye size={14} aria-hidden="true" /> Details</button><button type="button" onClick={() => openEdit(area)}><Pencil size={14} aria-hidden="true" /> Edit</button><button type="button" disabled={busyId === area.id} onClick={() => void toggleStatus(area)}>{busyId === area.id ? <LoaderCircle className="admin-area-spinner" size={14} /> : <span className={`admin-area-toggle-dot ${area.isActive ? "active" : ""}`} />}{area.isActive ? "Deactivate" : "Activate"}</button><button className="danger" type="button" aria-label={`Delete or deactivate ${area.name}`} disabled={busyId === area.id} onClick={() => void removeArea(area)}><Trash2 size={15} aria-hidden="true" /></button></footer></article>)}
        </section> : <section className="operator-recycling-empty admin-area-empty"><span><MapPinned size={23} aria-hidden="true" /></span><h2>{areas.length ? "No areas match these filters" : "No collection areas yet"}</h2><p>{areas.length ? "Try another search or status filter." : "Add a city or district to make pickup coverage available to Customers."}</p>{!areas.length && <button className="admin-area-primary-button" type="button" onClick={openCreate}><Plus size={15} aria-hidden="true" /> Add service area</button>}</section>}
      </div>

    </main>

      {portalReady && modal !== null && createPortal((
        <>
      {(modal === "create" || modal === "edit") && <div className="admin-area-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) closeModal(); }}><section className="admin-area-modal" role="dialog" aria-modal="true" aria-labelledby="admin-area-form-title"><button className="admin-area-modal-close" type="button" aria-label="Close" onClick={closeModal}><X size={18} aria-hidden="true" /></button><span className="admin-area-modal-kicker"><MapPinned size={15} aria-hidden="true" /> PICKUP COVERAGE</span><h2 id="admin-area-form-title">{modal === "create" ? "Create service area" : "Update service area"}</h2><p>{modal === "create" ? "Add the place name and a short note to help Customers choose the right pickup area." : "Update location information and control availability for new requests."}</p><form className="admin-area-form" onSubmit={saveArea}>
        <label>Area name<input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} maxLength={80} required placeholder="e.g. Dhanmondi" /></label>
        <label>City or district<input value={form.city} onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))} maxLength={100} required placeholder="e.g. Dhaka" /></label>
        <label>Short description<textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} maxLength={500} rows={3} required placeholder="Describe the service coverage for this area." /></label>
        <label className="admin-area-availability"><span><strong>Available for new pickup requests</strong><small>Inactive areas are hidden from Customer forms.</small></span><input type="checkbox" checked={form.isActive} onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))} /><i aria-hidden="true" /></label>
        <footer><button className="admin-area-secondary-button" type="button" disabled={saving} onClick={closeModal}>Cancel</button><button className="admin-area-primary-button" type="submit" disabled={saving}>{saving ? <LoaderCircle className="admin-area-spinner" size={16} /> : <Check size={16} />}{saving ? "Saving…" : modal === "create" ? "Create area" : "Save changes"}</button></footer>
      </form></section></div>}

      {modal === "details" && selected && <div className="admin-area-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}><section className="admin-area-modal admin-area-detail-modal" role="dialog" aria-modal="true" aria-labelledby="admin-area-details-title"><button className="admin-area-modal-close" type="button" aria-label="Close" onClick={closeModal}><X size={18} aria-hidden="true" /></button><div className="admin-area-detail-visual"><span><MapPinned size={28} aria-hidden="true" /></span><small>WASTORIA SERVICE COVERAGE</small></div><div className="admin-area-detail-body"><span className={`admin-area-status ${selected.isActive ? "active" : "inactive"}`}><i />{selected.isActive ? "Active · available for pickup" : "Inactive · unavailable for new pickup"}</span><h2 id="admin-area-details-title">{selected.name}</h2><p className="admin-area-detail-city"><MapPin size={15} aria-hidden="true" />{selected.city}</p><p>{selected.description}</p><dl><div><dt>Created</dt><dd>{dateText(selected.createdAt)}</dd></div><div><dt>Last updated</dt><dd>{dateText(selected.updatedAt)}</dd></div></dl><footer><button className="admin-area-secondary-button" type="button" onClick={() => void toggleStatus(selected)}>{selected.isActive ? "Deactivate area" : "Activate area"}</button><button className="admin-area-primary-button" type="button" onClick={() => openEdit(selected)}><Pencil size={14} aria-hidden="true" /> Edit area</button></footer></div></section></div>}
        </>
      ), document.body)}
      </>
  );
}
