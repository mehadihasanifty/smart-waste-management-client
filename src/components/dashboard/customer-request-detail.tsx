"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Check, CheckCircle2, ClipboardList, Clock3, MapPin, PackageCheck, Phone, RefreshCw, RotateCcw, Truck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { CustomerPaymentAction } from "@/components/dashboard/workflow/customer-payment-action";

type RecyclingInfo = { actualWeightKg: number | null; recyclableWeightKg: number | null; nonRecyclableWeightKg: number | null; recyclingCenter: { name: string; city: string; address: string } | null; processingNotes: string; processingStatus: "PENDING" | "PROCESSED"; processedAt: string | null } | null;
type RequestCategory = { categoryId: string; name: string; estimatedWeightKg: number | null; actualWeightKg: number | null; description: string; unitPricePerKg: number | null; priceCurrency: string | null; estimatedFee: number | null; finalFee: number | null; recycling: RecyclingInfo; processingStatus: "PENDING" | "PROCESSED" };
type RequestDetails = {
  id: string;
  requestNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string | null;
  cashPaymentStatus: string | null;
  processingStatus: "PENDING" | "PROCESSED";
  createdAt: string | null;
  updatedAt: string | null;
  requestedAt: string | null;
  approvedAt: string | null;
  scheduledAt: string | null;
  collectionStartedAt: string | null;
  collectedAt: string | null;
  finalFeeConfirmedAt: string | null;
  paidAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  categories: RequestCategory[];
  actualTotalWeightKg: number | null;
  pickup: { address: string; area: string; preferredDate: string | null; scheduledDate: string | null; preferredTimeSlot: string; instructions: string };
  operator: { name: string; email: string | null; phoneNumber: string | null } | null;
  estimatedTotalFee: number | null;
  estimatedFeeByCurrency: Record<string, number> | null;
  finalCollectionFee: number | null;
  finalCollectionFeeByCurrency: Record<string, number> | null;
  finalCollectionFeeCurrency: string | null;
  currency: string | null;
  collectionNotes: string;
  recyclingSummary: string;
};

const timelineSteps = [
  { key: "requested", label: "Request submitted", description: "Your request is with the Admin team.", dateKey: "requestedAt" },
  { key: "approved", label: "Approved", description: "The request has been reviewed.", dateKey: "approvedAt" },
  { key: "scheduled", label: "Pickup scheduled", description: "A pickup date has been arranged.", dateKey: "scheduledAt" },
  { key: "collecting", label: "Collection in progress", description: "The Operator is handling the collection.", dateKey: "collectionStartedAt" },
  { key: "collected", label: "Waste collected", description: "Actual weights and collection notes have been recorded.", dateKey: "collectedAt" },
  { key: "fee", label: "Final fee confirmed", description: "The final amount uses actual weights and saved category prices.", dateKey: "finalFeeConfirmedAt" },
  { key: "paid", label: "Payment verified", description: "Payment was confirmed by the backend and gateway.", dateKey: "paidAt" },
  { key: "completed", label: "Recycling completed", description: "All categories have been processed by the Operator.", dateKey: "completedAt" },
] as const;

function normalizedStatus(status: string) { return status.toLowerCase().replace(/[_-]+/g, " ").trim(); }
function statusTone(status: string) {
  const value = normalizedStatus(status);
  if (["completed", "collected", "done", "paid"].includes(value)) return "completed";
  if (["awaiting payment", "unpaid", "pending"].includes(value)) return "pending";
  if (["cancelled", "canceled", "failed", "rejected"].includes(value)) return "cancelled";
  if (["approved", "scheduled", "pickup scheduled", "confirmed", "assigned", "in progress", "collection started"].includes(value)) return "scheduled";
  if (["requested", "pending", "awaiting approval", "pending approval"].includes(value)) return "pending";
  return "other";
}
function formatDate(value: string | null) {
  if (!value) return "Not recorded yet";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not recorded yet" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}
function formatWeight(value: number | null) {
  return value === null ? "Not recorded yet" : `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)} kg`;
}
function formatMoney(value: number | null, currency: string | null) {
  if (value === null) return "Not available yet";
  return `${currency ? `${currency} ` : ""}${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)}`;
}
function formatEstimate(details: RequestDetails) {
  if (details.estimatedTotalFee !== null) return formatMoney(details.estimatedTotalFee, details.currency);
  const parts = Object.entries(details.estimatedFeeByCurrency ?? {}).map(([currency, amount]) => formatMoney(amount, currency === "UNSPECIFIED" ? null : currency));
  return parts.length ? parts.join(" + ") : "Not available yet";
}
function formatFinalFee(details: RequestDetails) {
  if (details.finalCollectionFee !== null) return formatMoney(details.finalCollectionFee, details.finalCollectionFeeCurrency || details.currency);
  const parts = Object.entries(details.finalCollectionFeeByCurrency ?? {}).map(([currency, amount]) => formatMoney(amount, currency === "UNSPECIFIED" ? null : currency));
  return parts.length ? parts.join(" + ") : "Not available yet";
}
function canCancel(status: string, collectionStartedAt: string | null) { return !collectionStartedAt && ["requested", "approved", "scheduled"].includes(normalizedStatus(status)); }

export function CustomerRequestDetail({ requestId }: { requestId: string }) {
  const [details, setDetails] = useState<RequestDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const loadDetails = useCallback(async (signal?: AbortSignal) => {
    const response = await apiFetch(`/api/customer/collection-requests/${encodeURIComponent(requestId)}`, { signal });
    const payload = await response.json() as { request?: RequestDetails; message?: string };
    if (!response.ok || !payload.request) throw new Error(payload.message || "Request details could not be loaded.");
    return payload.request;
  }, [requestId]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      void loadDetails(controller.signal).then((data) => {
        if (!controller.signal.aborted) { setDetails(data); setError(""); }
      }).catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Request details could not be loaded.");
      }).finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    }, 0);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [loadDetails, reloadKey]);

  async function cancelRequest() {
    setIsCancelling(true);
    setError("");
    try {
      const response = await apiFetch(`/api/customer/collection-requests/${encodeURIComponent(requestId)}/cancel`, { method: "POST" });
      const payload = await response.json() as { message?: string };
      if (!response.ok) throw new Error(payload.message || "This request could not be cancelled.");
      setShowCancelConfirm(false);
      toast.success(payload.message || "Request cancelled.");
      const cancelledAt = new Date().toISOString();
      setDetails((current) => current ? { ...current, status: "CANCELLED", cancelledAt, updatedAt: cancelledAt } : current);
      try {
        const freshDetails = await loadDetails();
        setDetails(freshDetails);
      } catch {
        setError("The request was cancelled, but its latest details could not be refreshed.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "This request could not be cancelled.");
    } finally {
      setIsCancelling(false);
    }
  }

  if (isLoading) return <main className="dashboard-page request-detail-page"><div className="dashboard-shell"><div className="requests-empty" role="status"><span className="request-spinner" />Loading request details…</div></div></main>;
  if (error && !details) return <main className="dashboard-page request-detail-page"><div className="dashboard-shell"><Link className="request-back-link" href="/dashboard/requests"><ArrowLeft size={15} aria-hidden="true" /> My requests</Link><div className="customer-dashboard-error" role="alert"><p>{error}</p><button type="button" onClick={() => setReloadKey((value) => value + 1)}><RefreshCw size={15} aria-hidden="true" /> Try again</button></div></div></main>;
  if (!details) return null;

  const status = normalizedStatus(details.status);
  const currentStage = status === "completed" || status === "done" ? 7
    : status === "paid" ? 6
      : status === "awaiting payment" ? 5
        : status === "collected" ? 4
          : details.collectionStartedAt ? 3
          : ["collection started", "collection in progress", "in progress", "picked up"].includes(status) ? 3
            : status === "scheduled" || status === "pickup scheduled" ? 2
              : status === "approved" || status === "assigned" || status === "confirmed" ? 1 : 0;
  const isCancelled = status === "cancelled" || status === "canceled";
  const isRejected = status === "rejected";
  const isTerminal = isCancelled || isRejected;

  return (
    <main className="dashboard-page request-detail-page">
      <div className="dashboard-shell request-detail-shell">
        <Link className="request-back-link" href="/dashboard/requests"><ArrowLeft size={15} aria-hidden="true" /> My collection requests</Link>
        {error && <div className="request-form-error" role="alert">{error}</div>}
        <header className="request-detail-heading">
          <div><span className="dashboard-eyebrow"><ClipboardList size={15} aria-hidden="true" /> REQUEST DETAILS</span><h1>{details.requestNumber}</h1><p className="dashboard-description">Submitted {formatDate(details.createdAt)}</p></div>
          <span className={`request-status-badge ${statusTone(details.status)}`}>{details.status}</span>
        </header>

        <section className="request-timeline-card" aria-labelledby="request-timeline-title">
          <div className="request-section-title"><div><span>COLLECTION PROGRESS</span><h2 id="request-timeline-title">Your request timeline</h2></div><Clock3 size={19} aria-hidden="true" /></div>
          <ol className="request-timeline">
            {timelineSteps.map((item, index) => {
              const dateValue = details[item.dateKey];
              const done = index === 0 || index < currentStage || (index === currentStage && Boolean(dateValue));
              const current = !isTerminal && index === currentStage && !details.completedAt;
              return <li className={`${done ? "done" : ""}${current ? " current" : ""}`} key={item.key}><span className="request-timeline-marker">{done ? <Check size={14} aria-hidden="true" /> : index + 1}</span><div><strong>{item.label}</strong><p>{item.description}</p><small>{formatDate(dateValue)}</small></div></li>;
            })}
            {isTerminal && <li className="cancelled"><span className="request-timeline-marker"><RotateCcw size={13} aria-hidden="true" /></span><div><strong>{isCancelled ? "Request cancelled" : "Request declined"}</strong><p>{isCancelled ? "The collection will not go ahead." : "The request was not approved for collection."}</p><small>{formatDate(isCancelled ? details.cancelledAt : details.updatedAt)}</small></div></li>}
          </ol>
        </section>

        <div className="request-detail-grid">
          <section className="request-detail-card request-detail-wide"><div className="request-section-title"><div><span>WASTE INFORMATION</span><h2>Selected categories</h2></div><PackageCheck size={19} aria-hidden="true" /></div>{details.actualTotalWeightKg !== null && <p className="request-detail-total-weight">Actual total collected: <strong>{formatWeight(details.actualTotalWeightKg)}</strong></p>}
            {details.categories.length ? <div className="request-detail-category-list">{details.categories.map((item, index) => <article className="request-detail-category" key={`${item.categoryId || item.name}-${index}`}><div className="request-detail-category-heading"><strong>{item.name}</strong>{item.description && <p>{item.description}</p>}</div><div><span>Estimated weight</span><strong>{formatWeight(item.estimatedWeightKg)}</strong></div><div><span>Actual collected</span><strong>{formatWeight(item.actualWeightKg)}</strong></div>{item.unitPricePerKg !== null && <div><span>Unit price</span><strong>{formatMoney(item.unitPricePerKg, item.priceCurrency)} / kg</strong></div>}{item.finalFee !== null && <div><span>Final fee</span><strong>{formatMoney(item.finalFee, item.priceCurrency)}</strong></div>}</article>)}</div> : <p className="request-detail-muted">Category details are not available.</p>}
          </section>

          <section className="request-detail-card"><div className="request-section-title"><div><span>PICKUP INFORMATION</span><h2>Collection location</h2></div><MapPin size={19} aria-hidden="true" /></div><dl className="request-detail-facts"><div><dt>Pickup address</dt><dd>{details.pickup.address || "Not provided"}</dd></div><div><dt>City or service area</dt><dd>{details.pickup.area || "Not provided"}</dd></div><div><dt>Scheduled pickup date</dt><dd>{formatDate(details.pickup.scheduledDate ?? details.pickup.preferredDate)}</dd></div><div><dt>Preferred time</dt><dd>{details.pickup.preferredTimeSlot || "Not set"}</dd></div>{details.pickup.instructions && <div><dt>Pickup instructions</dt><dd>{details.pickup.instructions}</dd></div>}</dl></section>

          <section className="request-detail-card"><div className="request-section-title"><div><span>COLLECTION TEAM</span><h2>Assigned Operator</h2></div><UserRound size={19} aria-hidden="true" /></div>{details.operator ? <div className="request-operator"><strong>{details.operator.name}</strong>{details.operator.email && <a href={`mailto:${details.operator.email}`}>{details.operator.email}</a>}{details.operator.phoneNumber && <a href={`tel:${details.operator.phoneNumber}`}><Phone size={14} aria-hidden="true" />{details.operator.phoneNumber}</a>}</div> : <p className="request-detail-muted">An Operator has not been assigned yet.</p>}</section>

          <section className="request-detail-card"><div className="request-section-title"><div><span>FEES & PAYMENT</span><h2>Collection charges</h2></div><span className={`request-status-badge ${statusTone(details.paymentStatus)}`}>{details.paymentStatus}</span></div><dl className="request-detail-facts"><div><dt>Estimated collection fee</dt><dd>{formatEstimate(details)}</dd></div><div><dt>Final collection fee</dt><dd>{formatFinalFee(details)}</dd></div><div><dt>Payment status</dt><dd>{details.paymentStatus}</dd></div></dl>{status === "awaiting payment" && details.paymentStatus.toLowerCase() !== "paid" && <><p className="request-detail-muted">{details.paymentStatus.toLowerCase() === "failed" ? "The previous payment attempt failed. No payment was recorded; you can safely try again." : details.paymentStatus.toLowerCase() === "cancelled" || details.paymentStatus.toLowerCase() === "canceled" ? "The previous checkout expired without payment. No payment was recorded; you can safely try again." : "The final fee has been confirmed from the actual collected weights and saved category prices. Payment is now due."}</p><CustomerPaymentAction requestId={details.id} amount={details.finalCollectionFee} currency={details.finalCollectionFeeCurrency || details.currency} disabled={details.finalCollectionFee === null} cashPending={details.paymentMethod?.toLowerCase() === "cash" && details.cashPaymentStatus === "REQUESTED"} /></>}{details.paymentStatus.toLowerCase() === "paid" && <p className="workflow-payment-confirmed"><CheckCircle2 size={16} aria-hidden="true" /> Payment is confirmed. The Operator can now record recycling details.</p>}</section>

          <section className="request-detail-card"><div className="request-section-title"><div><span>OPERATOR UPDATE</span><h2>Collection notes</h2></div><Truck size={19} aria-hidden="true" /></div><p className="request-detail-prose">{details.collectionNotes || "No collection notes have been added yet."}</p></section>
          <section className="request-detail-card request-recycling-detail"><div className="request-section-title"><div><span>RECOVERY & REUSE</span><h2>Recycling summary</h2></div><span className={`request-status-badge ${details.processingStatus === "PROCESSED" ? "completed" : "pending"}`}>{details.processingStatus}</span></div>{details.categories.some((item) => item.recycling?.processingStatus === "PROCESSED") ? <div className="request-recycling-list">{details.categories.map((item, index) => item.recycling?.processingStatus === "PROCESSED" && <article key={`${item.categoryId || item.name}-${index}`}><header><strong>{item.name}</strong><span className="request-status-badge completed">PROCESSED</span></header><div><span>Actual collected<strong>{formatWeight(item.recycling.actualWeightKg ?? item.actualWeightKg)}</strong></span><span>Recyclable<strong>{formatWeight(item.recycling.recyclableWeightKg)}</strong></span><span>Non-recyclable<strong>{formatWeight(item.recycling.nonRecyclableWeightKg)}</strong></span></div>{item.recycling.recyclingCenter && <p><strong>Recycling center:</strong> {item.recycling.recyclingCenter.name}{item.recycling.recyclingCenter.city ? ` · ${item.recycling.recyclingCenter.city}` : ""}{item.recycling.recyclingCenter.address ? ` · ${item.recycling.recyclingCenter.address}` : ""}</p>}{item.recycling.processingNotes && <p>{item.recycling.processingNotes}</p>}</article>)}</div> : <p className="request-detail-prose">{details.recyclingSummary || "Sorting and recycling details will appear here after the Operator processes your collected waste."}</p>}</section>
        </div>

        {canCancel(details.status, details.collectionStartedAt) ? <section className="request-cancel-card"><div><strong>Need to cancel this pickup?</strong><p>You can cancel while the request is requested, approved, or scheduled.</p></div>{showCancelConfirm ? <div className="request-cancel-actions"><button type="button" className="request-cancel-keep" disabled={isCancelling} onClick={() => setShowCancelConfirm(false)}>Keep request</button><button type="button" className="request-cancel-confirm" disabled={isCancelling} onClick={cancelRequest}>{isCancelling ? "Cancelling…" : "Confirm cancellation"}</button></div> : <button type="button" className="request-cancel-open" onClick={() => setShowCancelConfirm(true)}>Cancel request</button>}</section>
          : !isTerminal && <p className="request-cancel-unavailable">Cancellation is unavailable after collection has started.</p>}
        <div className="request-detail-footer"><Link href="/dashboard/requests"><ArrowLeft size={15} aria-hidden="true" /> Back to all requests</Link><span><CalendarDays size={15} aria-hidden="true" /> Updated {formatDate(details.updatedAt)}</span><span><CheckCircle2 size={15} aria-hidden="true" /> Customer-only request details</span></div>
      </div>
    </main>
  );
}
