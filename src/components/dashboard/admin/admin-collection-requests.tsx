"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, ClipboardList, Clock3, CreditCard, Leaf, LoaderCircle, MapPin, RefreshCw, Search, Truck, UserRound, XCircle } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";

type AdminRequestRow = {
  id: string; requestNumber: string; status: string; paymentStatus: string; processingStatus: string;
  customerName: string; customerEmail: string; categories: string[]; pickupAddress: string; pickupArea: string;
  preferredDate: string | null; estimatedFee: number | null; finalFee: number | null; rejectionReason: string; updatedAt: string | null;
};

function statusClass(status: string) { return status.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "unknown"; }
function amount(value: number | null, currency = "BDT") { return value === null ? "—" : `${currency} ${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)}`; }
function dateLabel(value: string | null) { if (!value) return "Date not set"; const date = new Date(value); return Number.isNaN(date.getTime()) ? "Date not set" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date); }
function normalized(value: string) { return value.toLowerCase().replace(/[_-]+/g, " ").trim(); }
function needsApproval(status: string) { return ["requested", "pending", "awaiting approval", "pending approval"].includes(normalized(status)); }

export function AdminCollectionRequests() {
  const [requests, setRequests] = useState<AdminRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      void apiFetch("/api/admin/requests", { signal: controller.signal }).then(async (response) => {
        const payload = await response.json() as { requests?: AdminRequestRow[]; message?: string };
        if (!response.ok) throw new Error(payload.message || "Requests could not be loaded.");
        if (!controller.signal.aborted) { setRequests(payload.requests ?? []); setError(""); }
      }).catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Requests could not be loaded.");
      }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 0);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [reload]);

  const visibleRequests = useMemo(() => requests.filter((request) => {
    const search = `${request.requestNumber} ${request.customerName} ${request.customerEmail}`.toLowerCase();
    const matchesSearch = search.includes(query.trim().toLowerCase());
    const matchesStatus = statusFilter === "all" || normalized(request.status) === normalized(statusFilter);
    const matchesPayment = paymentFilter === "all" || normalized(request.paymentStatus) === normalized(paymentFilter);
    return matchesSearch && matchesStatus && matchesPayment;
  }), [requests, query, statusFilter, paymentFilter]);
  const pendingCount = requests.filter((item) => ["requested", "pending", "awaiting approval", "pending approval"].includes(normalized(item.status))).length;

  return (
    <main className="dashboard-page operator-workflow-page admin-request-management-page">
      <div className="dashboard-shell admin-request-management-shell">
        <Link className="request-back-link" href="/admin/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Admin dashboard</Link>
        <header className="operator-workflow-heading admin-request-management-heading"><div><span className="dashboard-eyebrow"><ClipboardList size={15} aria-hidden="true" /> ADMIN WORKSPACE · REQUEST REVIEW</span><h1>Collection requests.</h1><p className="dashboard-description">Review Customer requests, assign an active Operator and track payment and collection progress.</p></div><div className="admin-request-count-card"><span><Clock3 size={16} aria-hidden="true" /> Awaiting review</span><strong>{new Intl.NumberFormat().format(pendingCount)}</strong></div></header>

        <section className="admin-request-toolbar" aria-label="Search and filter collection requests">
          <label><Search size={16} aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search request number or Customer" aria-label="Search by request number or Customer name" /></label>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by request status"><option value="all">All request statuses</option><option value="requested">Requested</option><option value="approved">Approved</option><option value="scheduled">Scheduled</option><option value="collected">Collected</option><option value="awaiting payment">Awaiting payment</option><option value="paid">Paid</option><option value="completed">Completed</option><option value="rejected">Rejected</option><option value="cancelled">Cancelled</option></select>
          <select value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)} aria-label="Filter by payment status"><option value="all">All payment statuses</option><option value="unpaid">Unpaid</option><option value="pending">Pending</option><option value="paid">Paid</option><option value="failed">Failed</option></select>
          <span className="admin-request-results-count">{visibleRequests.length} requests</span>
        </section>

        {error && <div className="request-form-error" role="alert">{error}<button type="button" onClick={() => setReload((value) => value + 1)}><RefreshCw size={14} aria-hidden="true" /> Try again</button></div>}
        {loading ? <div className="requests-empty" role="status"><span className="request-spinner" />Loading all collection requests…</div> : visibleRequests.length ? <section className="admin-managed-request-list" aria-label="All collection requests">
          {visibleRequests.map((item) => <article className="admin-managed-request-card" key={item.id}>
            <header><div><span>REQUEST · {dateLabel(item.updatedAt)}</span><h2>{item.requestNumber}</h2></div><div className="admin-managed-request-badges"><span className={`admin-request-badge ${statusClass(item.status)}`}>{item.status.replace(/[_-]+/g, " ")}</span><span className={`admin-request-badge payment-${statusClass(item.paymentStatus)}`}>{item.paymentStatus.replace(/[_-]+/g, " ")}</span></div></header>
            <div className="admin-managed-request-summary"><div><small>CUSTOMER</small><strong><UserRound size={14} aria-hidden="true" />{item.customerName}</strong>{item.customerEmail && <span>{item.customerEmail}</span>}</div><div><small>PICKUP</small><strong><MapPin size={14} aria-hidden="true" />{item.pickupArea || item.pickupAddress || "Address not set"}</strong><span>{item.pickupAddress || "Full pickup address not provided"}</span></div><div><small>COLLECTION</small><strong><Leaf size={14} aria-hidden="true" />{item.categories.length ? item.categories.join(", ") : "No categories"}</strong><span><CalendarDays size={13} aria-hidden="true" /> {dateLabel(item.preferredDate)}</span></div></div>
            {item.rejectionReason && <p className="admin-request-rejection-note"><XCircle size={14} aria-hidden="true" /> Rejection reason: {item.rejectionReason}</p>}
            <footer><span><CreditCard size={14} aria-hidden="true" /> Estimated {amount(item.estimatedFee)}{item.finalFee !== null ? ` · Final ${amount(item.finalFee)}` : ""}</span><Link href={`/admin/requests/${encodeURIComponent(item.id)}`}>Review details <ArrowRight size={15} aria-hidden="true" /></Link></footer>
          </article>)}
        </section> : <section className="operator-recycling-empty admin-request-empty"><span><ClipboardList size={23} aria-hidden="true" /></span><h2>{requests.length ? "No requests match these filters" : "No collection requests yet"}</h2><p>{requests.length ? "Try a different request search or status filter." : "New Customer collection requests will appear here for review."}</p></section>}
      </div>
    </main>
  );
}

type AdminOperatorOption = { id: string; name: string; email: string; isActive: boolean };
type RequestCategory = { itemIndex: number; categoryId: string; categoryName: string; estimatedWeightKg: number | null; actualWeightKg: number | null; unitPricePerKg: number | null; estimatedFee: number | null; finalFee: number | null; processingStatus: string; recycling: { recyclableWeightKg: number | null; nonRecyclableWeightKg: number | null; processingNotes: string; recyclingCenter: { name: string; city: string; address: string } | null } | null };
type AdminRequestDetails = {
  id: string; requestNumber: string; status: string; paymentStatus: string; processingStatus: string; rejectionReason: string;
  customer: { id: string; name: string; email: string; phoneNumber: string };
  pickup: { address: string; area: string; preferredDate: string | null; scheduledDate: string | null; preferredTimeSlot: string; instructions: string };
  operator: { id: string; name: string; email: string; phoneNumber: string; isActive: boolean } | null;
  estimatedFee: number | null; estimatedFeeByCurrency: Record<string, number> | null; finalFee: number | null; finalFeeCurrency: string | null; actualTotalWeightKg: number | null; collectionNotes: string;
  payment: { transactionId: string; method: string; amount: number | null; date: string | null };
  requestedAt: string | null; approvedAt: string | null; scheduledAt: string | null; collectionStartedAt: string | null; collectedAt: string | null; completedAt: string | null;
  categories: RequestCategory[];
};

function hasCollectionStarted(request: AdminRequestDetails) {
  const state = normalized(request.status);
  return ["in progress", "collection started", "picked up", "collected", "awaiting payment", "paid", "completed", "done"].includes(state)
    || Boolean(request.collectionStartedAt || request.collectedAt || request.completedAt)
    || request.categories.some((category) => category.actualWeightKg !== null);
}

export function AdminRequestDetailsPage({ requestId }: { requestId: string }) {
  const [record, setRecord] = useState<AdminRequestDetails | null>(null);
  const [operators, setOperators] = useState<AdminOperatorOption[]>([]);
  const [selectedOperatorId, setSelectedOperatorId] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      void Promise.all([
        apiFetch(`/api/admin/requests/${encodeURIComponent(requestId)}`, { signal: controller.signal }),
        apiFetch("/api/admin/operators", { signal: controller.signal }),
      ]).then(async ([requestResponse, operatorResponse]) => {
        const [requestPayload, operatorPayload] = await Promise.all([
          requestResponse.json() as Promise<{ request?: AdminRequestDetails; message?: string }>,
          operatorResponse.json() as Promise<{ operators?: AdminOperatorOption[]; message?: string }>,
        ]);
        if (!requestResponse.ok || !requestPayload.request) throw new Error(requestPayload.message || "Request details could not be loaded.");
        if (!operatorResponse.ok) throw new Error(operatorPayload.message || "Operator options could not be loaded.");
        if (!controller.signal.aborted) {
          setRecord(requestPayload.request);
          const active = (operatorPayload.operators ?? []).filter((operator) => operator.isActive);
          setOperators(active);
          setSelectedOperatorId((current) => current || requestPayload.request?.operator?.id || active[0]?.id || "");
          setRejectionReason(""); setError("");
        }
      }).catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Request details could not be loaded.");
      }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 0);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [requestId, reload]);

  async function runAction(action: "approve" | "assign" | "reject" | "cancel", event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (action === "cancel" && !window.confirm("Cancel this collection request before collection starts?")) return;
    if (action !== "reject" && action !== "cancel" && !selectedOperatorId) { toast.error("Select an active Operator first."); return; }
    if (action === "reject" && rejectionReason.trim().length < 5) { toast.error("Enter a rejection reason with at least 5 characters."); return; }
    setBusy(true);
    try {
      const response = await apiFetch(`/api/admin/requests/${encodeURIComponent(requestId)}/${action}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action === "reject" ? { reason: rejectionReason.trim() } : action === "cancel" ? {} : { operatorId: selectedOperatorId }),
      });
      const payload = await response.json() as { message?: string };
      if (!response.ok) throw new Error(payload.message || "The request could not be updated.");
      toast.success(payload.message || "Request updated.");
      setReload((value) => value + 1);
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "The request could not be updated."); }
    finally { setBusy(false); }
  }

  if (loading) return <main className="dashboard-page operator-workflow-page"><div className="dashboard-shell"><div className="requests-empty" role="status"><span className="request-spinner" />Loading request details…</div></div></main>;

  return <main className="dashboard-page operator-workflow-page admin-request-detail-page"><div className="dashboard-shell admin-request-detail-shell">
    <Link className="request-back-link" href="/admin/requests"><ArrowLeft size={15} aria-hidden="true" /> All collection requests</Link>
    {error ? <div className="request-form-error" role="alert">{error}<button type="button" onClick={() => setReload((value) => value + 1)}><RefreshCw size={14} aria-hidden="true" /> Try again</button></div> : record && <>
      <header className="admin-request-detail-heading"><div><span className="dashboard-eyebrow"><ClipboardList size={15} aria-hidden="true" /> REQUEST REVIEW · {dateLabel(record.requestedAt)}</span><h1>{record.requestNumber}</h1><p className="dashboard-description">Review the submitted details, payment state and collection progress before taking action.</p></div><span className={`admin-request-badge ${statusClass(record.status)}`}>{record.status.replace(/[_-]+/g, " ")}</span></header>

      <section className="admin-request-review-grid">
        <article className="admin-request-review-card"><header><UserRound size={17} aria-hidden="true" /><h2>Customer</h2></header><strong>{record.customer.name}</strong><a href={`mailto:${record.customer.email}`}>{record.customer.email || "No email"}</a><a href={`tel:${record.customer.phoneNumber}`}>{record.customer.phoneNumber || "No phone number"}</a></article>
        <article className="admin-request-review-card"><header><MapPin size={17} aria-hidden="true" /><h2>Pickup information</h2></header><strong>{record.pickup.address || "Address not set"}</strong><span>{record.pickup.area || "Service area not set"}</span><span>{record.pickup.preferredDate ? dateLabel(record.pickup.preferredDate) : "Preferred date not set"}{record.pickup.preferredTimeSlot ? ` · ${record.pickup.preferredTimeSlot}` : ""}</span>{record.pickup.scheduledDate && <span>Scheduled: {dateLabel(record.pickup.scheduledDate)}</span>}{record.pickup.instructions && <p>{record.pickup.instructions}</p>}</article>
        <article className="admin-request-review-card"><header><CreditCard size={17} aria-hidden="true" /><h2>Payment</h2></header><span>Payment status <b className={`admin-request-badge payment-${statusClass(record.paymentStatus)}`}>{record.paymentStatus}</b></span><strong>{record.finalFee !== null ? amount(record.finalFee, record.finalFeeCurrency || "BDT") : amount(record.estimatedFee)}</strong>{record.payment.transactionId && <span>Transaction · {record.payment.transactionId}</span>}{record.payment.method && <span>Method · {record.payment.method}</span>}{record.payment.date && <span>Paid · {dateLabel(record.payment.date)}</span>}</article>
        <article className="admin-request-review-card"><header><Truck size={17} aria-hidden="true" /><h2>Assigned Operator</h2></header>{record.operator ? <><strong>{record.operator.name}</strong><a href={`mailto:${record.operator.email}`}>{record.operator.email || "No email"}</a><a href={`tel:${record.operator.phoneNumber}`}>{record.operator.phoneNumber || "No phone number"}</a><span>{record.operator.isActive ? "Active account" : "Inactive account"}</span></> : <span>No Operator assigned yet.</span>}</article>
      </section>

      <section className="operator-workflow-card admin-request-category-card"><header className="operator-workflow-card-heading"><div><span>REQUESTED MATERIALS</span><h2>Categories and collection amounts</h2></div><span className="admin-request-total-fee">Estimated {amount(record.estimatedFee)}</span></header>{record.categories.length ? <div className="admin-request-category-table">{record.categories.map((category) => <article key={category.itemIndex}><div><strong>{category.categoryName}</strong><span>Price · {amount(category.unitPricePerKg, record.finalFeeCurrency || "BDT")} / kg</span></div><span>Estimated<strong>{category.estimatedWeightKg === null ? "—" : `${category.estimatedWeightKg} kg`}</strong></span><span>Actual<strong>{category.actualWeightKg === null ? "Not collected" : `${category.actualWeightKg} kg`}</strong></span><span>Final fee<strong>{amount(category.finalFee, record.finalFeeCurrency || "BDT")}</strong></span></article>)}</div> : <p>No waste categories are attached to this request.</p>}{record.actualTotalWeightKg !== null && <p className="admin-request-actual-total">Actual collected total: <strong>{record.actualTotalWeightKg} kg</strong> · Final amount: <strong>{amount(record.finalFee, record.finalFeeCurrency || "BDT")}</strong></p>}</section>

      {record.rejectionReason && <section className="admin-request-rejection-detail"><XCircle size={16} aria-hidden="true" /><div><strong>Rejection reason</strong><p>{record.rejectionReason}</p></div></section>}
      {(record.collectionNotes || record.categories.some((category) => category.recycling)) && <section className="operator-workflow-card admin-request-processing-card"><header className="operator-workflow-card-heading"><div><span>COLLECTION & RECYCLING</span><h2>Operator processing notes</h2></div><span className={`recycling-processing-badge ${record.processingStatus === "PROCESSED" ? "processed" : "pending"}`}>{record.processingStatus}</span></header>{record.collectionNotes && <p>{record.collectionNotes}</p>}{record.categories.filter((category) => category.recycling).map((category) => <article key={category.itemIndex}><strong>{category.categoryName}</strong><span>Recyclable {category.recycling?.recyclableWeightKg ?? 0} kg · Non-recyclable {category.recycling?.nonRecyclableWeightKg ?? 0} kg</span>{category.recycling?.recyclingCenter && <span>{category.recycling.recyclingCenter.name}{category.recycling.recyclingCenter.city ? ` · ${category.recycling.recyclingCenter.city}` : ""}</span>}{category.recycling?.processingNotes && <p>{category.recycling.processingNotes}</p>}</article>)}</section>}

      {!hasCollectionStarted(record) && !["rejected", "cancelled", "completed"].includes(normalized(record.status)) && <section className="admin-request-actions-panel"><header><span className="dashboard-eyebrow"><Check size={15} aria-hidden="true" /> ADMIN REVIEW ACTIONS</span><h2>Approve, assign or reject this request</h2><p>Notifications are saved for the Customer and Operator after the request is updated.</p></header>
        <form className="admin-request-approve-form" onSubmit={(event) => void runAction(needsApproval(record.status) ? "approve" : "assign", event)}><label>Active Operator<select value={selectedOperatorId} onChange={(event) => setSelectedOperatorId(event.target.value)}><option value="">Select an active Operator</option>{operators.map((operator) => <option key={operator.id} value={operator.id}>{operator.name}{operator.email ? ` · ${operator.email}` : ""}{operator.id === record.operator?.id ? " · currently assigned" : ""}</option>)}</select><small>Only active Operator accounts can be assigned.</small></label><button className="admin-request-approve-button" type="submit" disabled={busy || !operators.length}>{busy ? <LoaderCircle className="admin-request-spinner" size={16} /> : <Check size={16} />}{needsApproval(record.status) ? "Approve & assign" : record.operator ? "Reassign Operator" : "Assign Operator"}</button></form>
        <form className="admin-request-reject-form" onSubmit={(event) => void runAction("reject", event)}><label>Rejection reason<textarea value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} minLength={5} maxLength={500} rows={3} placeholder="Explain why this request cannot be accepted." required /></label><button type="submit" disabled={busy || rejectionReason.trim().length < 5}><XCircle size={15} aria-hidden="true" /> Reject request</button></form>
        <form className="admin-request-reject-form admin-request-cancel-form" onSubmit={(event) => void runAction("cancel", event)}><button type="submit" disabled={busy}><XCircle size={15} aria-hidden="true" /> Cancel request</button></form>
      </section>}
      {hasCollectionStarted(record) && <p className="admin-request-locked-note"><Clock3 size={15} aria-hidden="true" /> Assignment and rejection are locked because collection has started.</p>}
    </>}
  </div></main>;
}

