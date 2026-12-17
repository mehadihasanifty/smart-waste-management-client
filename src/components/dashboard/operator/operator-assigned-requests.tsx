"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, ClipboardList, MapPin, RefreshCw, Scale, UserRound } from "lucide-react";
import { apiFetch } from "@/lib/api-client";

type AssignedRequest = {
  id: string;
  requestNumber: string;
  customerName: string;
  pickupAddress: string;
  serviceArea: string;
  preferredPickupDate: string | null;
  categories: Array<{ categoryName: string; estimatedWeightKg: number | null }>;
  estimatedWeightKg: number | null;
  status: string;
};

function statusTone(status: string) {
  const value = status.toLowerCase().replace(/[_-]+/g, " ");
  if (["completed", "collected", "done"].includes(value)) return "completed";
  if (["cancelled", "canceled", "rejected"].includes(value)) return "cancelled";
  if (["approved", "scheduled", "pickup scheduled", "confirmed", "assigned", "in progress", "collection started"].includes(value)) return "scheduled";
  if (["requested", "pending", "awaiting approval", "pending approval"].includes(value)) return "pending";
  return "other";
}

function displayDate(value: string | null) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not scheduled" : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function displayWeight(value: number | null) {
  return value === null ? "Not provided" : `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)} kg`;
}

export function OperatorAssignedRequests() {
  const [requests, setRequests] = useState<AssignedRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadAssignedRequests() {
      setIsLoading(true);
      try {
        const response = await apiFetch("/api/operator/requests", { signal: controller.signal });
        const payload = await response.json() as { requests?: unknown; message?: string };
        if (!response.ok) throw new Error(payload.message || "Assigned requests could not be loaded.");
        if (!controller.signal.aborted) {
          setRequests(Array.isArray(payload.requests) ? payload.requests as AssignedRequest[] : []);
          setError("");
        }
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Assigned requests could not be loaded.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void loadAssignedRequests();
    return () => controller.abort();
  }, [reloadKey]);

  return (
    <main className="dashboard-page operator-requests-page">
      <div className="dashboard-shell operator-requests-shell">
        <Link className="request-back-link" href="/operator/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Operator dashboard</Link>
        <header className="operator-requests-heading"><span className="dashboard-eyebrow"><ClipboardList size={15} aria-hidden="true" /> OPERATOR WORKSPACE</span><h1>My assigned requests.</h1><p className="dashboard-description">Collection requests assigned to your operator account. Each card shows the pickup details you need to get started.</p></header>

        {error && <div className="customer-dashboard-error" role="alert"><p>{error}</p><button type="button" onClick={() => setReloadKey((value) => value + 1)}><RefreshCw size={15} aria-hidden="true" /> Try again</button></div>}
        <section className="operator-assigned-list" aria-label="Requests assigned to you" aria-busy={isLoading}>
          {isLoading ? <div className="requests-empty" role="status"><span className="request-spinner" />Loading your assigned requests…</div>
            : requests.length ? requests.map((request) => <article className="operator-assigned-card" key={request.id}>
              <header className="operator-assigned-card-heading"><div><span>REQUEST NUMBER</span><strong>{request.requestNumber}</strong></div><span className={`request-status-badge ${statusTone(request.status)}`}>{request.status}</span></header>
              <div className="operator-assigned-primary"><div className="operator-assigned-person"><span><UserRound size={17} aria-hidden="true" /></span><div><small>CUSTOMER</small><strong>{request.customerName}</strong></div></div><div className="operator-assigned-date"><CalendarDays size={17} aria-hidden="true" /><div><small>PREFERRED PICKUP</small><strong>{displayDate(request.preferredPickupDate)}</strong></div></div></div>
              <div className="operator-assigned-address"><MapPin size={17} aria-hidden="true" /><div><small>PICKUP ADDRESS{request.serviceArea ? ` · ${request.serviceArea}` : ""}</small><strong>{request.pickupAddress}</strong></div></div>
              <div className="operator-assigned-footer"><div className="operator-assigned-categories"><small>WASTE CATEGORIES</small><div>{request.categories.length ? request.categories.map((category, index) => <span className="operator-category-chip" key={`${category.categoryName}-${index}`}>{category.categoryName}{category.estimatedWeightKg !== null && ` · ${displayWeight(category.estimatedWeightKg)}`}</span>) : <span className="operator-category-chip">Category details not provided</span>}</div></div><div className="operator-assigned-actions"><div className="operator-assigned-weight"><Scale size={17} aria-hidden="true" /><div><small>ESTIMATED TOTAL</small><strong>{displayWeight(request.estimatedWeightKg)}</strong></div></div><Link className="operator-open-request" href={`/operator/requests/${encodeURIComponent(request.id)}`}>Manage request <ArrowRight size={14} aria-hidden="true" /></Link></div></div>
            </article>) : <div className="requests-empty"><span><ClipboardList size={24} aria-hidden="true" /></span><strong>No requests assigned yet</strong><p>Requests assigned to your operator account will appear here.</p></div>}
        </section>
      </div>
    </main>
  );
}
