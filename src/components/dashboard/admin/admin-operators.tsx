"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, ClipboardList, Eye, EyeOff, LoaderCircle, MapPin, Pencil, Phone, Plus, RefreshCw, Search, ShieldCheck, Trash2, UserRoundCog, Users, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { useLocalList } from "@/lib/use-local-list";
import { CollectionPaginationControls, NameSort } from "@/components/dashboard/collection-list-controls";
import { useConfirmAction } from "@/components/confirm-action";

type OperatorStats = { totalAssignedRequests: number; newAssignedRequests: number; scheduledPickups: number; collectedRequests: number; completedRequests: number; totalCollectedWasteKg: number; totalRecycledWasteKg: number };
type Operator = { id: string; name: string; email: string; phoneNumber: string; image: string | null; isActive: boolean; createdAt: string | null; updatedAt: string | null; stats?: OperatorStats };
type AssignedRequest = { id: string; requestNumber: string; status: string; pickupAddress: string; pickupArea: string; preferredDate: string | null; categories: string[]; estimatedWeightKg: number; actualWeightKg: number | null; updatedAt: string | null };
type OperatorDetails = { operator: Operator; requests: AssignedRequest[] };
type FormState = { fullName: string; email: string; phoneNumber: string; temporaryPassword: string };
const blankForm: FormState = { fullName: "", email: "", phoneNumber: "", temporaryPassword: "" };

function count(value: number | undefined) { return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value ?? 0); }
function weight(value: number | undefined) { return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value ?? 0)} kg`; }
function shortDate(value: string | null) {
  if (!value) return "Date not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date not set" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}
function initials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "OP"; }

export function AdminOperators() {
  const confirmAction = useConfirmAction();
  const [operators, setOperators] = useState<Operator[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [modal, setModal] = useState<"create" | "edit" | "details" | null>(null);
  const [selected, setSelected] = useState<Operator | null>(null);
  const [details, setDetails] = useState<OperatorDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [detailsReload, setDetailsReload] = useState(0);
  const [form, setForm] = useState<FormState>(blankForm);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch("/api/admin/operators", { signal: controller.signal }).then(async (response) => {
      const payload = await response.json() as { operators?: Operator[]; message?: string };
      if (!response.ok) throw new Error(payload.message || "Operators could not be loaded.");
      if (!controller.signal.aborted) { setOperators(payload.operators ?? []); setError(""); }
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Operators could not be loaded.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [reload]);

  useEffect(() => {
    if (modal !== "details" || !selected) return;
    const controller = new AbortController();
    void apiFetch(`/api/admin/operators/${encodeURIComponent(selected.id)}`, { signal: controller.signal }).then(async (response) => {
      const payload = await response.json() as OperatorDetails & { message?: string };
      if (!response.ok || !payload.operator) throw new Error(payload.message || "Operator details could not be loaded.");
      if (!controller.signal.aborted) setDetails(payload);
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) setDetailsError(cause instanceof Error ? cause.message : "Operator details could not be loaded.");
    }).finally(() => { if (!controller.signal.aborted) setDetailsLoading(false); });
    return () => controller.abort();
  }, [modal, selected, detailsReload]);

  const filteredOperators = useMemo(() => operators.filter((operator) => {
    const textMatches = `${operator.name} ${operator.email} ${operator.phoneNumber}`.toLowerCase().includes(query.trim().toLowerCase());
    const statusMatches = statusFilter === "all" || (statusFilter === "active" ? operator.isActive : !operator.isActive);
    return textMatches && statusMatches;
  }), [operators, query, statusFilter]);
  const operatorList = useLocalList(filteredOperators, (operator) => operator.name);
  const activeCount = operators.filter((operator) => operator.isActive).length;
  const assignedCount = operators.reduce((total, operator) => total + (operator.stats?.totalAssignedRequests ?? 0), 0);

  function openCreate() { setSelected(null); setForm(blankForm); setShowPassword(false); setModal("create"); }
  function openEdit(operator: Operator) {
    setSelected(operator); setForm({ fullName: operator.name, email: operator.email, phoneNumber: operator.phoneNumber, temporaryPassword: "" }); setShowPassword(false); setModal("edit");
  }
  function closeModal() { setModal(null); setDetails(null); setSelected(null); setDetailsError(""); setForm(blankForm); setShowPassword(false); }

  async function submitOperator(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.fullName.trim().length < 2 || !form.email.trim() || !form.phoneNumber.trim()) { toast.error("Enter the Operator’s name, email and phone number."); return; }
    if (modal === "create" && form.temporaryPassword.length < 8) { toast.error("Temporary password must contain at least 8 characters."); return; }
    setSaving(true);
    try {
      const isEditing = modal === "edit" && selected;
      const response = await apiFetch(isEditing ? `/api/admin/operators/${encodeURIComponent(selected.id)}` : "/api/admin/operators", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isEditing
          ? { fullName: form.fullName.trim(), email: form.email.trim(), phoneNumber: form.phoneNumber.trim() }
          : { fullName: form.fullName.trim(), email: form.email.trim(), phoneNumber: form.phoneNumber.trim(), temporaryPassword: form.temporaryPassword }),
      });
      const payload = await response.json() as { operator?: Operator; message?: string };
      if (!response.ok || !payload.operator) throw new Error(payload.message || "Operator account could not be saved.");
      setOperators((current) => isEditing
        ? current.map((operator) => operator.id === payload.operator?.id ? { ...payload.operator!, stats: operator.stats } : operator)
        : [payload.operator!, ...current]);
      toast.success(payload.message || (isEditing ? "Operator information updated." : "Operator account created."));
      closeModal();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Operator account could not be saved.");
    } finally { setSaving(false); }
  }

  async function changeStatus(operator: Operator) {
    setBusyId(operator.id);
    try {
      const response = await apiFetch(`/api/admin/operators/${encodeURIComponent(operator.id)}/status`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !operator.isActive }),
      });
      const payload = await response.json() as { operator?: Operator; message?: string };
      if (!response.ok || !payload.operator) throw new Error(payload.message || "Operator status could not be updated.");
      setOperators((current) => current.map((item) => item.id === operator.id ? { ...payload.operator!, stats: item.stats } : item));
      if (selected?.id === operator.id) setSelected((current) => current ? { ...current, isActive: payload.operator!.isActive } : current);
      if (details?.operator.id === operator.id) setDetails((current) => current ? { ...current, operator: { ...current.operator, isActive: payload.operator!.isActive } } : current);
      toast.success(payload.message || "Operator status updated.");
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Operator status could not be updated."); }
    finally { setBusyId(""); }
  }

  async function removeOperator(operator: Operator) {
    if (!await confirmAction({ title: `Remove ${operator.name}?`, description: "Operators with existing collection records will be deactivated instead of deleted.", confirmLabel: "Remove operator" })) return;
    setBusyId(operator.id);
    try {
      const response = await apiFetch(`/api/admin/operators/${encodeURIComponent(operator.id)}`, { method: "DELETE" });
      const payload = await response.json() as { message?: string; deactivated?: boolean };
      if (!response.ok) throw new Error(payload.message || "Operator account could not be removed.");
      setOperators((current) => payload.deactivated
        ? current.map((item) => item.id === operator.id ? { ...item, isActive: false } : item)
        : current.filter((item) => item.id !== operator.id));
      if (selected?.id === operator.id) closeModal();
      toast.success(payload.message || "Operator account removed.");
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Operator account could not be removed."); }
    finally { setBusyId(""); }
  }

  function summaryCard(title: string, value: string, note: string, icon: typeof Users) {
    const Icon = icon;
    return <article className="operator-stat-card admin-operators-stat"><span className="operator-stat-icon green"><Icon size={18} aria-hidden="true" /></span><p>{title}</p><strong>{value}</strong><small>{note}</small></article>;
  }

  return (
    <main className="dashboard-page operator-workflow-page admin-operators-page">
      <div className="dashboard-shell admin-operators-shell">
        <Link className="request-back-link" href="/admin/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Admin dashboard</Link>
        <header className="operator-workflow-heading admin-operators-heading"><div><span className="dashboard-eyebrow"><UserRoundCog size={15} aria-hidden="true" /> ADMIN WORKSPACE · TEAM ACCESS</span><h1>Manage operators.</h1><p className="dashboard-description">Create trusted collection accounts, review their assigned work and manage account access.</p></div><button className="admin-operator-primary-button" type="button" onClick={openCreate}><Plus size={16} aria-hidden="true" /> Create operator</button></header>

        <section className="admin-operators-summary" aria-label="Operator account summary">
          {summaryCard("Operator accounts", count(operators.length), "Registered collection staff", Users)}
          {summaryCard("Active accounts", count(activeCount), "Can sign in and work", ShieldCheck)}
          {summaryCard("Assigned requests", count(assignedCount), "Across all operators", ClipboardList)}
        </section>

        <section className="admin-operators-toolbar" aria-label="Search and filter operators"><label><Search size={16} aria-hidden="true" /><input value={query} onChange={(event) => { setQuery(event.target.value); operatorList.resetPage(); }} placeholder="Search by name, email or phone" aria-label="Search operators" /></label><select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value as typeof statusFilter); operatorList.resetPage(); }} aria-label="Filter operators by account status"><option value="all">All accounts</option><option value="active">Active</option><option value="inactive">Inactive</option></select><span>{filteredOperators.length} shown</span></section>

        {error && <div className="request-form-error" role="alert">{error}<button type="button" onClick={() => { setLoading(true); setReload((value) => value + 1); }}><RefreshCw size={14} aria-hidden="true" /> Try again</button></div>}
        {!loading && operatorList.pagination.total > 0 && <div className="local-list-controls"><NameSort value={operatorList.sort} onChange={operatorList.changeSort} /><CollectionPaginationControls pagination={operatorList.pagination} onPage={operatorList.changePage} onLimit={operatorList.changeLimit} /></div>}
        {loading ? <div className="requests-empty" role="status"><span className="request-spinner" />Loading Operator accounts…</div> : filteredOperators.length ? <section className="admin-operators-list" aria-label="Operator accounts">
          {operatorList.items.map((operator) => <article className="admin-operator-card" key={operator.id}>
            <header className="admin-operator-card-head"><div className="admin-operator-avatar">{operator.image ? <Image src={operator.image} alt="" fill unoptimized sizes="52px" /> : <span>{initials(operator.name)}</span>}</div><div className="admin-operator-identity"><span className={`admin-operator-status ${operator.isActive ? "active" : "inactive"}`}><i />{operator.isActive ? "Active" : "Inactive"}</span><h2>{operator.name}</h2><p>{operator.email}</p></div><button className="admin-operator-icon-button" type="button" aria-label={`Edit ${operator.name}`} onClick={() => openEdit(operator)}><Pencil size={15} aria-hidden="true" /></button></header>
            <div className="admin-operator-contact"><span><Phone size={14} aria-hidden="true" />{operator.phoneNumber || "No phone number"}</span><span><ClipboardList size={14} aria-hidden="true" />{count(operator.stats?.totalAssignedRequests)} assigned</span></div>
            <div className="admin-operator-metrics"><div><small>Scheduled</small><strong>{count(operator.stats?.scheduledPickups)}</strong></div><div><small>Completed</small><strong>{count(operator.stats?.completedRequests)}</strong></div><div><small>Collected</small><strong>{weight(operator.stats?.totalCollectedWasteKg)}</strong></div></div>
            <footer className="admin-operator-card-actions"><button type="button" onClick={() => { setSelected(operator); setDetailsLoading(true); setDetailsError(""); setModal("details"); }}><Eye size={14} aria-hidden="true" /> View details</button><button type="button" disabled={busyId === operator.id} onClick={() => void changeStatus(operator)}>{busyId === operator.id ? <LoaderCircle className="admin-operator-spinner" size={14} /> : <span className={`admin-operator-toggle ${operator.isActive ? "active" : ""}`} />} {operator.isActive ? "Deactivate" : "Activate"}</button><button className="danger" type="button" aria-label={`Delete or deactivate ${operator.name}`} disabled={busyId === operator.id} onClick={() => void removeOperator(operator)}><Trash2 size={15} aria-hidden="true" /></button></footer>
          </article>)}
        </section> : <section className="operator-recycling-empty admin-operators-empty"><span><UserRoundCog size={23} aria-hidden="true" /></span><h2>{operators.length ? "No Operators match this filter" : "No Operator accounts yet"}</h2><p>{operators.length ? "Try another search or account status." : "Create an Operator account to assign collection work to your team."}</p>{!operators.length && <button className="admin-operator-primary-button" type="button" onClick={openCreate}><Plus size={15} aria-hidden="true" /> Create operator</button>}</section>}
      </div>

      {(modal === "create" || modal === "edit") && <div className="admin-operator-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) closeModal(); }}><section className="admin-operator-modal admin-operator-form-modal" role="dialog" aria-modal="true" aria-labelledby="admin-operator-form-title"><button className="admin-operator-modal-close" type="button" onClick={closeModal} aria-label="Close"><X size={18} aria-hidden="true" /></button><span className="admin-operator-modal-kicker"><UserRoundCog size={15} aria-hidden="true" /> ADMIN CONTROLLED ACCESS</span><h2 id="admin-operator-form-title">{modal === "create" ? "Create Operator account" : "Update Operator information"}</h2><p>{modal === "create" ? "Only an Admin can create Operator accounts. Share the temporary password with the Operator securely." : "Update the Operator’s contact information."}</p><form className="admin-operator-form" onSubmit={submitOperator}>
        <label>Full name<input value={form.fullName} onChange={(event) => setForm((state) => ({ ...state, fullName: event.target.value }))} maxLength={80} autoComplete="name" required placeholder="Operator full name" /></label>
        <label>Email address<input type="email" value={form.email} onChange={(event) => setForm((state) => ({ ...state, email: event.target.value }))} maxLength={254} autoComplete="email" required placeholder="operator@example.com" /></label>
        <label>Phone number<input type="tel" value={form.phoneNumber} onChange={(event) => setForm((state) => ({ ...state, phoneNumber: event.target.value }))} autoComplete="tel" required placeholder="+880 1XXX-XXXXXX" /></label>
        {modal === "create" && <label>Temporary password<div className="admin-operator-password-field"><input type={showPassword ? "text" : "password"} value={form.temporaryPassword} onChange={(event) => setForm((state) => ({ ...state, temporaryPassword: event.target.value }))} minLength={8} maxLength={128} autoComplete="new-password" required placeholder="At least 8 characters" /><button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide temporary password" : "Show temporary password"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div><small>Stored securely as a password hash.</small></label>}
        <footer><button className="admin-operator-secondary-button" type="button" disabled={saving} onClick={closeModal}>Cancel</button><button className="admin-operator-primary-button" type="submit" disabled={saving}>{saving ? <LoaderCircle className="admin-operator-spinner" size={16} /> : <Check size={16} />}{saving ? "Saving…" : modal === "create" ? "Create account" : "Save changes"}</button></footer>
      </form></section></div>}

      {modal === "details" && selected && <div className="admin-operator-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}><section className="admin-operator-modal admin-operator-details-modal" role="dialog" aria-modal="true" aria-labelledby="admin-operator-details-title"><button className="admin-operator-modal-close" type="button" onClick={closeModal} aria-label="Close"><X size={18} aria-hidden="true" /></button>
        {detailsLoading ? <div className="requests-empty" role="status"><span className="request-spinner" />Loading assigned work and statistics…</div> : detailsError ? <div className="request-form-error" role="alert">{detailsError}<button type="button" onClick={() => { setDetailsLoading(true); setDetailsError(""); setDetailsReload((value) => value + 1); }}>Try again</button></div> : details && <>
          <div className="admin-operator-details-head"><div className="admin-operator-avatar large">{details.operator.image ? <Image src={details.operator.image} alt="" fill unoptimized sizes="64px" /> : <span>{initials(details.operator.name)}</span>}</div><div><span className={`admin-operator-status ${details.operator.isActive ? "active" : "inactive"}`}><i />{details.operator.isActive ? "Active account" : "Inactive account"}</span><h2 id="admin-operator-details-title">{details.operator.name}</h2><p>{details.operator.email}</p></div></div>
          <div className="admin-operator-details-contact"><span><Phone size={15} aria-hidden="true" />{details.operator.phoneNumber || "No phone number"}</span><span><ShieldCheck size={15} aria-hidden="true" />Operator role</span></div>
          <section className="admin-operator-detail-stats" aria-label="Operator collection statistics"><div><small>Assigned</small><strong>{count(details.operator.stats?.totalAssignedRequests)}</strong></div><div><small>New assigned</small><strong>{count(details.operator.stats?.newAssignedRequests)}</strong></div><div><small>Scheduled</small><strong>{count(details.operator.stats?.scheduledPickups)}</strong></div><div><small>Collected</small><strong>{count(details.operator.stats?.collectedRequests)}</strong></div><div><small>Completed</small><strong>{count(details.operator.stats?.completedRequests)}</strong></div><div><small>Waste collected</small><strong>{weight(details.operator.stats?.totalCollectedWasteKg)}</strong></div><div><small>Waste recycled</small><strong>{weight(details.operator.stats?.totalRecycledWasteKg)}</strong></div></section>
          <section className="admin-operator-assigned"><header><div><span>ASSIGNED WORK</span><h3>Collection requests</h3></div><span>{details.requests.length} total</span></header>{details.requests.length ? <div className="admin-operator-request-list">{details.requests.map((request) => <article key={request.id}><div><span>{request.status}</span><strong>{request.requestNumber}</strong><p><MapPin size={13} aria-hidden="true" />{[request.pickupAddress, request.pickupArea].filter(Boolean).join(" · ") || "Pickup address not set"}</p><small>{request.categories.join(", ") || "No categories"} · Estimated {weight(request.estimatedWeightKg)}{request.actualWeightKg !== null ? ` · Actual ${weight(request.actualWeightKg)}` : ""}</small></div><div><time>{shortDate(request.preferredDate)}</time><Link href={`/admin/requests/${encodeURIComponent(request.id)}`} onClick={closeModal}>Open <ArrowRight size={13} aria-hidden="true" /></Link></div></article>)}</div> : <p className="admin-operator-no-requests">No collection requests are currently assigned to this Operator.</p>}</section>
          <footer className="admin-operator-detail-actions"><button className="admin-operator-secondary-button" type="button" onClick={() => void changeStatus(details.operator)} disabled={busyId === details.operator.id}>{details.operator.isActive ? "Deactivate account" : "Activate account"}</button><button className="admin-operator-secondary-button danger" type="button" onClick={() => void removeOperator(details.operator)} disabled={busyId === details.operator.id}><Trash2 size={14} aria-hidden="true" /> Delete or deactivate</button><button className="admin-operator-primary-button" type="button" onClick={() => openEdit(details.operator)}><Pencil size={14} aria-hidden="true" /> Edit operator</button></footer>
        </>}
      </section></div>}
    </main>
  );
}
