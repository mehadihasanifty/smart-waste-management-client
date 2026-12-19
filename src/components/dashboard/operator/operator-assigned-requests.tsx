"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, ClipboardList, MapPin, RefreshCw, Scale, Search, UserRound } from "lucide-react";
import { useCollectionList } from "@/lib/use-collection-list";
import { CollectionPaginationControls, CollectionSort } from "@/components/dashboard/collection-list-controls";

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
  const list = useCollectionList<AssignedRequest>("/api/operator/requests");
  const { records: requests, loading: isLoading, error, filters, updateFilter, pagination } = list;

  return (
    <main className="dashboard-page operator-requests-page">
      <div className="dashboard-shell operator-requests-shell">
        <Link className="request-back-link" href="/operator/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Operator dashboard</Link>
        <header className="operator-requests-heading"><span className="dashboard-eyebrow"><ClipboardList size={15} aria-hidden="true" /> OPERATOR WORKSPACE</span><h1>My assigned requests.</h1><p className="dashboard-description">Collection requests assigned to your operator account. Each card shows the pickup details you need to get started.</p></header>

        <section className="admin-request-toolbar" aria-label="Search and filter assigned requests">
          <label><Search size={16} aria-hidden="true" /><input value={filters.q} onChange={(event) => updateFilter("q", event.target.value)} placeholder="Search request, customer or area" aria-label="Search assigned requests" /></label>
          <select aria-label="Filter request status" value={filters.status} onChange={(event) => updateFilter("status", event.target.value)}>
            <option value="all">All statuses</option><option value="REQUESTED">Requested</option><option value="APPROVED">Approved</option>
            <option value="SCHEDULED">Scheduled</option><option value="COLLECTED">Collected</option><option value="AWAITING_PAYMENT">Awaiting payment</option>
            <option value="PAID">Paid</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option><option value="REJECTED">Rejected</option>
          </select>
          <CollectionSort value={filters.sort} onChange={(value) => updateFilter("sort", value)} />
          <span className="admin-request-results-count">{pagination.total} requests</span>
        </section>
        {error && <div className="customer-dashboard-error" role="alert"><p>{error}</p><button type="button" onClick={list.retry}><RefreshCw size={15} aria-hidden="true" /> Try again</button></div>}
        <section className="operator-assigned-list" aria-label="Requests assigned to you" aria-busy={isLoading}>
          {isLoading ? <div className="requests-empty" role="status"><span className="request-spinner" />Loading your assigned requests…</div>
            : requests.length ? requests.map((request) => <article className="operator-assigned-card" key={request.id}>
              <header className="operator-assigned-card-heading"><div><span>REQUEST NUMBER</span><strong>{request.requestNumber}</strong></div><span className={`request-status-badge ${statusTone(request.status)}`}>{request.status}</span></header>
              <div className="operator-assigned-primary"><div className="operator-assigned-person"><span><UserRound size={17} aria-hidden="true" /></span><div><small>CUSTOMER</small><strong>{request.customerName}</strong></div></div><div className="operator-assigned-date"><CalendarDays size={17} aria-hidden="true" /><div><small>PREFERRED PICKUP</small><strong>{displayDate(request.preferredPickupDate)}</strong></div></div></div>
              <div className="operator-assigned-address"><MapPin size={17} aria-hidden="true" /><div><small>PICKUP ADDRESS{request.serviceArea ? ` · ${request.serviceArea}` : ""}</small><strong>{request.pickupAddress}</strong></div></div>
              <div className="operator-assigned-footer"><div className="operator-assigned-categories"><small>WASTE CATEGORIES</small><div>{request.categories.length ? request.categories.map((category, index) => <span className="operator-category-chip" key={`${category.categoryName}-${index}`}>{category.categoryName}{category.estimatedWeightKg !== null && ` · ${displayWeight(category.estimatedWeightKg)}`}</span>) : <span className="operator-category-chip">Category details not provided</span>}</div></div><div className="operator-assigned-actions"><div className="operator-assigned-weight"><Scale size={17} aria-hidden="true" /><div><small>ESTIMATED TOTAL</small><strong>{displayWeight(request.estimatedWeightKg)}</strong></div></div><Link className="operator-open-request" href={`/operator/requests/${encodeURIComponent(request.id)}`}>Manage request <ArrowRight size={14} aria-hidden="true" /></Link></div></div>
            </article>) : <div className="requests-empty"><span><ClipboardList size={24} aria-hidden="true" /></span><strong>No requests assigned yet</strong><p>Requests assigned to your operator account will appear here.</p></div>}
        </section>
        {!isLoading && !error && <CollectionPaginationControls pagination={pagination} onPage={list.changePage} onLimit={list.changeLimit} />}
      </div>
    </main>
  );
}
