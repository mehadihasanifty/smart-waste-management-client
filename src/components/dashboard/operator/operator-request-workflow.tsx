"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, CalendarDays, CheckCircle2, ClipboardCheck, Clock3, ImagePlus, MapPin, Phone, RefreshCw, Scale, Truck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";

type RequestCategory = { itemIndex: number; categoryId: string; categoryName: string; estimatedWeightKg: number | null; actualWeightKg: number | null; description: string; unitPricePerKg: number | null; priceCurrency: string | null; calculatedFinalFee: number | null; finalFee: number | null };
type OperatorRequestDetails = {
  id: string;
  requestNumber: string;
  customer: { name: string; email: string | null; phoneNumber: string | null };
  pickup: { address: string; serviceArea: string; preferredDate: string | null; preferredTimeSlot: string; instructions: string; scheduledDate: string | null; scheduledTimeSlot: string };
  categories: RequestCategory[];
  status: string;
  collectionDate: string | null;
  collectionNotes: string;
  collectionProofFileId: string | null;
  actualTotalWeightKg: number | null;
  collectionStartedAt: string | null;
  calculatedFinalFee: number | null;
  calculatedFinalFeeByCurrency: Record<string, number> | null;
  calculatedFinalFeeCurrency: string | null;
  finalCollectionFee: number | null;
  finalCollectionFeeByCurrency: Record<string, number> | null;
  finalCollectionFeeCurrency: string | null;
  finalFeeConfirmedAt: string | null;
  paymentStatus: string;
  paymentMethod: string | null;
  cashPaymentStatus: string | null;
};

const pickupSlots = [
  { value: "morning", label: "Morning · 08:00–11:00" },
  { value: "midday", label: "Midday · 11:00–14:00" },
  { value: "afternoon", label: "Afternoon · 14:00–17:00" },
  { value: "evening", label: "Evening · 17:00–20:00" },
];

function normalizedStatus(status: string) { return status.toLowerCase().replace(/[_-]+/g, " ").trim(); }
function dateInputValue(value: string | null) { return value ? value.slice(0, 10) : ""; }
function displayDate(value: string | null) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not recorded" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}
function displayWeight(value: number | null) {
  return value === null ? "Not recorded yet" : `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)} kg`;
}
function displayFee(value: number | null, currency: string | null) {
  if (value === null) return "Not available";
  return `${currency ? `${currency} ` : ""}${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)}`;
}
function displayFeeBreakdown(total: number | null, currency: string | null, breakdown: Record<string, number> | null) {
  if (total !== null) return displayFee(total, currency);
  const parts = Object.entries(breakdown ?? {}).map(([code, amount]) => displayFee(amount, code === "UNSPECIFIED" ? null : code));
  return parts.length ? parts.join(" + ") : "Not available";
}
function statusTone(status: string) {
  const value = normalizedStatus(status);
  if (["completed", "collected", "done"].includes(value)) return "completed";
  if (["cancelled", "canceled", "rejected"].includes(value)) return "cancelled";
  if (["approved", "scheduled", "pickup scheduled", "confirmed", "assigned", "in progress", "collection started"].includes(value)) return "scheduled";
  if (value === "awaiting payment") return "pending";
  if (["requested", "pending", "awaiting approval", "pending approval"].includes(value)) return "pending";
  return "other";
}

export function OperatorRequestWorkflow({ requestId }: { requestId: string }) {
  const [details, setDetails] = useState<OperatorRequestDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmittingCollection, setIsSubmittingCollection] = useState(false);
  const [isConfirmingFee, setIsConfirmingFee] = useState(false);
  const [isConfirmingCashPayment, setIsConfirmingCashPayment] = useState(false);
  const [confirmedDate, setConfirmedDate] = useState("");
  const [confirmedTimeSlot, setConfirmedTimeSlot] = useState("");
  const [collectionDate, setCollectionDate] = useState("");
  const [collectionNotes, setCollectionNotes] = useState("");
  const [actualWeights, setActualWeights] = useState<Record<number, string>>({});
  const [proofImage, setProofImage] = useState<File | null>(null);
  const [today, setToday] = useState("");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const loadDetails = useCallback(async (signal?: AbortSignal) => {
    const response = await apiFetch(`/api/operator/requests/${encodeURIComponent(requestId)}`, { signal });
    const payload = await response.json() as { request?: OperatorRequestDetails; message?: string };
    if (!response.ok || !payload.request) throw new Error(payload.message || "Request details could not be loaded.");
    return payload.request;
  }, [requestId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const now = new Date();
      const localToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      setToday(localToday);
      setCollectionDate(localToday);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      void loadDetails(controller.signal).then((request) => {
        if (controller.signal.aborted) return;
        setDetails(request);
        setConfirmedDate(dateInputValue(request.pickup.scheduledDate) || dateInputValue(request.pickup.preferredDate));
        setConfirmedTimeSlot(request.pickup.scheduledTimeSlot || request.pickup.preferredTimeSlot || "");
        setCollectionNotes(request.collectionNotes || "");
        setActualWeights(Object.fromEntries(request.categories.map((item) => [item.itemIndex, item.actualWeightKg === null ? "" : String(item.actualWeightKg)])));
        if (request.collectionDate) setCollectionDate(dateInputValue(request.collectionDate));
        setError("");
      }).catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Request details could not be loaded.");
      }).finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    }, 0);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [loadDetails, reloadKey]);

  async function saveSchedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSavingSchedule(true);
    setError("");
    try {
      const response = await apiFetch(`/api/operator/requests/${encodeURIComponent(requestId)}/schedule`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmedPickupDate: confirmedDate, pickupTimeSlot: confirmedTimeSlot }),
      });
      const payload = await response.json() as { message?: string };
      if (!response.ok) throw new Error(payload.message || "Pickup schedule could not be saved.");
      toast.success(payload.message || "Pickup schedule saved.");
      setReloadKey((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pickup schedule could not be saved.");
    } finally {
      setIsSavingSchedule(false);
    }
  }

  async function startCollection() {
    setIsStarting(true);
    setError("");
    try {
      const response = await apiFetch(`/api/operator/requests/${encodeURIComponent(requestId)}/start`, { method: "POST" });
      const payload = await response.json() as { message?: string };
      if (!response.ok) throw new Error(payload.message || "Collection could not be started.");
      toast.success(payload.message || "Collection started.");
      setReloadKey((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Collection could not be started.");
    } finally {
      setIsStarting(false);
    }
  }

  async function saveCollection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!details) return;
    const missingWeight = details.categories.find((item) => {
      const value = Number(actualWeights[item.itemIndex]);
      return actualWeights[item.itemIndex]?.trim() === "" || !Number.isFinite(value) || value < 0 || value > 10000;
    });
    if (missingWeight) {
      setError(`Enter an actual weight from 0 to 10,000 kg for ${missingWeight.categoryName}.`);
      return;
    }
    if (proofImage && proofImage.size > 20 * 1024 * 1024) {
      setError("Collection proof image must be 20 MB or smaller.");
      return;
    }
    if (proofImage && !["image/jpeg", "image/png", "image/webp"].includes(proofImage.type)) {
      setError("Choose a JPEG, PNG, or WebP collection proof image.");
      return;
    }

    setIsSubmittingCollection(true);
    setError("");
    const body = new FormData();
    body.append("payload", JSON.stringify({
      collectionDate,
      collectionNotes: collectionNotes.trim(),
      items: details.categories.map((item) => ({
        itemIndex: item.itemIndex,
        categoryId: item.categoryId,
        actualWeightKg: Number(actualWeights[item.itemIndex]),
      })),
    }));
    if (proofImage) body.append("collectionProof", proofImage, proofImage.name);

    try {
      const response = await apiFetch(`/api/operator/requests/${encodeURIComponent(requestId)}/collection`, { method: "POST", body });
      const payload = await response.json() as { message?: string };
      if (!response.ok) throw new Error(payload.message || "Collection details could not be saved.");
      toast.success(payload.message || "Collection recorded.");
      setReloadKey((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Collection details could not be saved.");
    } finally {
      setIsSubmittingCollection(false);
    }
  }

  async function confirmFinalFee() {
    setIsConfirmingFee(true);
    setError("");
    try {
      const response = await apiFetch(`/api/operator/requests/${encodeURIComponent(requestId)}/confirm-final-fee`, { method: "POST" });
      const payload = await response.json() as { message?: string };
      if (!response.ok) throw new Error(payload.message || "Final fee could not be confirmed.");
      toast.success(payload.message || "Final fee confirmed for the Customer.");
      setReloadKey((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Final fee could not be confirmed.");
    } finally {
      setIsConfirmingFee(false);
    }
  }

  async function confirmCashPayment() {
    setIsConfirmingCashPayment(true);
    setError("");
    try {
      const response = await apiFetch(`/api/operator/requests/${encodeURIComponent(requestId)}/confirm-cash-payment`, { method: "PATCH" });
      const payload = await response.json() as { message?: string };
      if (!response.ok) throw new Error(payload.message || "Cash receipt could not be confirmed.");
      toast.success(payload.message || "Cash receipt confirmed and request marked paid.");
      setReloadKey((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Cash receipt could not be confirmed.");
    } finally {
      setIsConfirmingCashPayment(false);
    }
  }

  if (isLoading) return <main className="dashboard-page operator-workflow-page"><div className="dashboard-shell"><div className="requests-empty" role="status"><span className="request-spinner" />Loading assigned request…</div></div></main>;
  if (error && !details) return <main className="dashboard-page operator-workflow-page"><div className="dashboard-shell"><Link className="request-back-link" href="/operator/requests"><ArrowLeft size={15} aria-hidden="true" /> My assigned requests</Link><div className="customer-dashboard-error" role="alert"><p>{error}</p><button type="button" onClick={() => setReloadKey((value) => value + 1)}><RefreshCw size={15} aria-hidden="true" /> Try again</button></div></div></main>;
  if (!details) return null;

  const status = normalizedStatus(details.status);
  const collectionStarted = Boolean(details.collectionStartedAt) || ["in progress", "collection started", "picked up"].includes(status);
  const canSchedule = !collectionStarted && ["approved", "assigned", "scheduled", "pickup scheduled", "confirmed"].includes(status);
  const isScheduled = !collectionStarted && ["scheduled", "pickup scheduled"].includes(status);
  const isInProgress = collectionStarted;
  const isAwaitingPayment = status === "awaiting payment";
  const isFinalFeeConfirmed = isAwaitingPayment || Boolean(details.finalFeeConfirmedAt || details.finalCollectionFee !== null);
  const isCollected = ["collected", "awaiting payment", "completed", "done"].includes(status);

  return (
    <main className="dashboard-page operator-workflow-page">
      <div className="dashboard-shell operator-workflow-shell">
        <Link className="request-back-link" href="/operator/requests"><ArrowLeft size={15} aria-hidden="true" /> My assigned requests</Link>
        {error && <div className="request-form-error" role="alert">{error}</div>}
        <header className="operator-workflow-heading"><div><span className="dashboard-eyebrow"><ClipboardCheck size={15} aria-hidden="true" /> ASSIGNED COLLECTION</span><h1>{details.requestNumber}</h1><p className="dashboard-description">Review the pickup, confirm a schedule, and record the actual collected waste.</p></div><span className={`request-status-badge ${statusTone(details.status)}`}>{details.status}</span></header>

        <section className="operator-workflow-card" aria-labelledby="operator-request-information"><header className="operator-workflow-card-heading"><div><span>STEP 01 · REQUEST INFORMATION</span><h2 id="operator-request-information">Pickup details</h2></div><UserRound size={19} aria-hidden="true" /></header>
          <div className="operator-customer-contact"><div><small>CUSTOMER</small><strong>{details.customer.name}</strong></div>{details.customer.phoneNumber && <a href={`tel:${details.customer.phoneNumber}`}><Phone size={14} aria-hidden="true" />{details.customer.phoneNumber}</a>}{details.customer.email && <a href={`mailto:${details.customer.email}`}>{details.customer.email}</a>}</div>
          <div className="operator-pickup-summary"><div><MapPin size={17} aria-hidden="true" /><div><small>PICKUP ADDRESS{details.pickup.serviceArea ? ` · ${details.pickup.serviceArea}` : ""}</small><strong>{details.pickup.address}</strong></div></div><div><CalendarDays size={17} aria-hidden="true" /><div><small>CUSTOMER&apos;S PREFERRED PICKUP</small><strong>{displayDate(details.pickup.preferredDate)}{details.pickup.preferredTimeSlot ? ` · ${details.pickup.preferredTimeSlot}` : ""}</strong></div></div></div>
          {details.pickup.instructions && <div className="operator-customer-instructions"><strong>Customer instructions</strong><p>{details.pickup.instructions}</p></div>}
          <div className="operator-workflow-categories">{details.categories.map((item) => <article key={item.itemIndex}><div><strong>{item.categoryName}</strong>{item.description && <p>{item.description}</p>}</div><span>Estimated weight<strong>{displayWeight(item.estimatedWeightKg)}</strong></span>{isCollected && <><span>Actual weight<strong>{displayWeight(item.actualWeightKg)}</strong></span><span>Saved price / kg<strong>{displayFee(item.unitPricePerKg, item.priceCurrency)}</strong></span></>}</article>)}</div>
        </section>

        {canSchedule && <section className="operator-workflow-card" aria-labelledby="operator-schedule-title"><header className="operator-workflow-card-heading"><div><span>STEP 02 · CONFIRM PICKUP</span><h2 id="operator-schedule-title">Pickup schedule</h2></div><CalendarDays size={19} aria-hidden="true" /></header>
          <form className="operator-workflow-form" onSubmit={saveSchedule}><label>Confirmed pickup date<input type="date" min={today || undefined} required value={confirmedDate} onChange={(event) => setConfirmedDate(event.target.value)} /></label><label>Pickup time slot<select required value={confirmedTimeSlot} onChange={(event) => setConfirmedTimeSlot(event.target.value)}><option value="">Choose a time slot</option>{pickupSlots.map((slot) => <option value={slot.value} key={slot.value}>{slot.label}</option>)}</select></label><div className="operator-workflow-form-footer"><p>{isScheduled ? `Current schedule: ${displayDate(details.pickup.scheduledDate)} · ${details.pickup.scheduledTimeSlot || "Time not set"}` : "The request will move to SCHEDULED after you save this pickup time."}</p><button type="submit" disabled={isSavingSchedule || !confirmedDate || !confirmedTimeSlot}><CalendarDays size={15} aria-hidden="true" />{isSavingSchedule ? "Saving…" : isScheduled ? "Update schedule" : "Confirm schedule"}</button></div></form>
        </section>}

        {isScheduled && <section className="operator-start-collection"><div><strong>Pickup is scheduled</strong><p>Start collection when you arrive. The request stays SCHEDULED until you save the actual collected weights; customers cannot cancel after collection starts.</p></div><button type="button" disabled={isStarting} onClick={startCollection}>{isStarting ? "Starting…" : "Begin collection"}<Truck size={15} aria-hidden="true" /></button></section>}

        {isInProgress && <section className="operator-workflow-card" aria-labelledby="operator-collection-title"><header className="operator-workflow-card-heading"><div><span>STEP 03 · RECORD COLLECTION</span><h2 id="operator-collection-title">Actual waste collected</h2></div><Scale size={19} aria-hidden="true" /></header>
          <p className="operator-workflow-help">Enter the actual weight measured after collection for every selected category. This replaces the estimate for collection records.</p>
          <form className="operator-workflow-form operator-collection-form" onSubmit={saveCollection}>
            <div className="operator-actual-weight-list">{details.categories.map((item) => <label key={item.itemIndex}><span>{item.categoryName}<small>Estimated {displayWeight(item.estimatedWeightKg)}</small></span><div><input type="number" min="0" max="10000" step="0.01" inputMode="decimal" required placeholder="0.00" value={actualWeights[item.itemIndex] ?? ""} onChange={(event) => setActualWeights((current) => ({ ...current, [item.itemIndex]: event.target.value }))} /><small>kg</small></div></label>)}</div>
            <div className="operator-collection-fields"><label>Collection date<input type="date" max={today || undefined} required value={collectionDate} onChange={(event) => setCollectionDate(event.target.value)} /></label><label className="operator-proof-upload"><span><ImagePlus size={16} aria-hidden="true" /> Collection proof image <small>Optional · JPEG, PNG, or WebP · up to 20 MB</small></span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setProofImage(event.target.files?.[0] ?? null)} />{proofImage && <small className="operator-proof-name">{proofImage.name}</small>}</label><label className="operator-collection-notes">Collection notes <span>Optional</span><textarea rows={3} maxLength={1000} value={collectionNotes} onChange={(event) => setCollectionNotes(event.target.value)} placeholder="Add any useful collection or sorting notes…" /></label></div>
            <div className="operator-workflow-form-footer"><p>Saving the actual weights will mark this request as COLLECTED.</p><button type="submit" disabled={isSubmittingCollection || !collectionDate}><ClipboardCheck size={15} aria-hidden="true" />{isSubmittingCollection ? "Saving collection…" : "Save collection"}</button></div>
          </form>
        </section>}

        {isCollected && <section className="operator-workflow-card operator-collection-saved"><header className="operator-workflow-card-heading"><div><span>{isAwaitingPayment ? "FINAL FEE CONFIRMED" : "COLLECTION RECORDED"}</span><h2>{isAwaitingPayment ? "Final collection fee" : "Collection complete"}</h2></div><CheckCircle2 size={20} aria-hidden="true" /></header><div className="operator-collected-summary"><span>Collection date<strong>{displayDate(details.collectionDate)}</strong></span><span>Total actual weight<strong>{displayWeight(details.actualTotalWeightKg)}</strong></span>{details.collectionProofFileId && <span>Proof image<strong>Uploaded</strong></span>}</div>
          <div className="operator-final-fee"><div><span>{isAwaitingPayment ? "Customer payment due" : isFinalFeeConfirmed ? "Confirmed final fee" : "Backend-calculated final fee"}</span><strong>{displayFeeBreakdown(isFinalFeeConfirmed ? details.finalCollectionFee : details.calculatedFinalFee, isFinalFeeConfirmed ? details.finalCollectionFeeCurrency : details.calculatedFinalFeeCurrency, isFinalFeeConfirmed ? details.finalCollectionFeeByCurrency : details.calculatedFinalFeeByCurrency)}</strong></div><p>Calculated as the sum of each actual collected weight × its saved price per kg. Prices and final amounts are set by the system.</p></div>
          <div className="operator-final-fee-items">{details.categories.map((item) => <span key={item.itemIndex}>{item.categoryName}<strong>{displayWeight(item.actualWeightKg)} × {displayFee(item.unitPricePerKg, item.priceCurrency)} / kg = {displayFee(isFinalFeeConfirmed ? item.finalFee : item.calculatedFinalFee, item.priceCurrency)}</strong></span>)}</div>
          {isFinalFeeConfirmed && <p className="operator-saved-notes">Confirmed {displayDate(details.finalFeeConfirmedAt)} · Payment status: {details.paymentStatus}</p>}
          {status === "collected" && <div className="operator-workflow-form-footer operator-final-fee-footer"><p>Confirming sends this server-calculated amount to the Customer and changes the status to AWAITING_PAYMENT.</p><button type="button" disabled={isConfirmingFee || (details.calculatedFinalFee === null && !details.calculatedFinalFeeByCurrency)} onClick={confirmFinalFee}><CheckCircle2 size={15} aria-hidden="true" />{isConfirmingFee ? "Confirming…" : "Confirm final amount"}</button></div>}
          {isAwaitingPayment && details.paymentMethod?.toLowerCase() === "cash" && details.cashPaymentStatus === "REQUESTED" && <div className="operator-workflow-form-footer operator-final-fee-footer"><p>Confirm only after receiving the exact cash amount shown above. This records the payment and marks the request PAID.</p><button type="button" disabled={isConfirmingCashPayment} onClick={() => void confirmCashPayment()}><CheckCircle2 size={15} aria-hidden="true" />{isConfirmingCashPayment ? "Confirming cash…" : "Confirm cash received"}</button></div>}
          {details.collectionNotes && <p className="operator-saved-notes">{details.collectionNotes}</p>}</section>}

        {!canSchedule && !isScheduled && !isInProgress && !isCollected && <div className="request-form-notice operator-status-notice"><Clock3 size={17} aria-hidden="true" /><p>{status === "requested" ? "This request is waiting for Admin approval before it can be scheduled." : `No operator action is available while this request is ${details.status}.`}</p></div>}
      </div>
    </main>
  );
}
