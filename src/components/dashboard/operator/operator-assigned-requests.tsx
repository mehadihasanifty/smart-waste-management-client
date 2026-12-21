"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ClipboardList, RefreshCw, Search } from "lucide-react";
import { useCollectionList } from "@/lib/use-collection-list";
import { CollectionPaginationControls, CollectionSort } from "@/components/dashboard/collection-list-controls";
import { DataTable } from "@/components/dashboard/data-table";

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

function displayDate(value: string | null) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not scheduled" : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function displayWeight(value: number | null) {
  return value === null ? "Not provided" : `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)} kg`;
}

export function OperatorAssignedRequests() {
  const searchParams = useSearchParams();
  const requestedStatus = searchParams.get("status")?.toUpperCase();
  const validStatuses = ["REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "CANCELLED", "REJECTED"];
  const initialStatus = requestedStatus && validStatuses.includes(requestedStatus) ? requestedStatus : "all";
  const list = useCollectionList<AssignedRequest>("/api/operator/requests", { status: initialStatus });
  const { records: requests, loading: isLoading, error, filters, updateFilter, pagination } = list;

  return (
    <main className="dashboard-page operator-requests-page">
      <div className="dashboard-shell operator-requests-shell">
        <Link className="request-back-link" href="/operator/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Operator dashboard</Link>
        <header className="operator-requests-heading"><span className="dashboard-eyebrow"><ClipboardList size={15} aria-hidden="true" /> OPERATOR WORKSPACE</span><h1>My assigned requests.</h1><p className="dashboard-description">Collection requests assigned to your operator account, with pickup details and next steps.</p></header>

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
        <section aria-label="Requests assigned to you" aria-busy={isLoading}>
          {isLoading ? <div className="requests-empty" role="status"><span className="request-spinner" />Loading your assigned requests…</div>
            : <DataTable label="Requests assigned to you" emptyMessage="Requests assigned to your operator account will appear here." rows={requests} columns={[
              { key: "request", label: "Request", render: (item) => <><strong>{item.requestNumber}</strong><small>{item.status}</small></> },
              { key: "customer", label: "Customer", render: (item) => <strong>{item.customerName}</strong> },
              { key: "pickup", label: "Pickup address", render: (item) => <><strong>{item.pickupAddress}</strong><small>{item.serviceArea || "Area not specified"}</small></> },
              { key: "date", label: "Preferred date", render: (item) => displayDate(item.preferredPickupDate) },
              { key: "categories", label: "Waste categories", render: (item) => <><strong>{item.categories.map((category) => category.categoryName).join(", ") || "Not specified"}</strong><small>Estimated {displayWeight(item.estimatedWeightKg)}</small></> },
              { key: "action", label: "Action", render: (item) => <Link className="dashboard-table-action" href={`/operator/requests/${encodeURIComponent(item.id)}`}>Manage <ArrowRight size={14} aria-hidden="true" /></Link> },
            ]} />}
        </section>
        {!isLoading && !error && <CollectionPaginationControls pagination={pagination} onPage={list.changePage} onLimit={list.changeLimit} />}
      </div>
    </main>
  );
}
