"use client";

import { LoadingRows } from "@/components/status/loading-rows";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, ClipboardList, Search, SlidersHorizontal } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { DataTable } from "@/components/dashboard/data-table";
import { CollectionPaginationControls } from "@/components/dashboard/collection-list-controls";
import type { CollectionPagination } from "@/lib/use-collection-list";

type RequestRow = {
  id: string;
  requestNumber: string;
  categoryNames: string[];
  status: string;
  paymentStatus: string;
  createdAt: string | null;
  pickupDate: string | null;
  estimatedTotalFee: number | null;
  estimatedFeeByCurrency: Record<string, number> | null;
  finalCollectionFee: number | null;
  currency: string | null;
};

const statusOptions = [
  ["ALL", "All statuses"], ["REQUESTED", "Requested"], ["APPROVED", "Approved"],
  ["SCHEDULED", "Scheduled"], ["COLLECTED", "Collected"],
  ["AWAITING_PAYMENT", "Awaiting payment"], ["PAID", "Paid"],
  ["COMPLETED", "Completed"], ["CANCELLED", "Cancelled"], ["REJECTED", "Rejected"],
];

function statusTone(status: string) {
  const value = status.toLowerCase().replace(/[_-]+/g, " ");
  if (["completed", "collected", "done", "paid"].includes(value)) return "completed";
  if (value === "cancelled" || value === "canceled" || value === "rejected") return "cancelled";
  if (["approved", "scheduled", "pickup scheduled", "confirmed", "assigned", "in progress", "collection started"].includes(value)) return "scheduled";
  if (["requested", "pending", "awaiting approval", "pending approval"].includes(value)) return "pending";
  return "other";
}

function displayDate(value: string | null) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not scheduled" : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function displayMoney(value: number | null, currency: string | null) {
  if (value === null) return "Not available yet";
  return `${currency ? `${currency} ` : ""}${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)}`;
}

function displayFee(row: RequestRow) {
  if (row.estimatedTotalFee !== null) return displayMoney(row.estimatedTotalFee, row.currency);
  if (row.estimatedFeeByCurrency) {
    const parts = Object.entries(row.estimatedFeeByCurrency).map(([currency, amount]) => displayMoney(amount, currency === "UNSPECIFIED" ? null : currency));
    if (parts.length) return parts.join(" + ");
  }
  return "Not available yet";
}

export function CustomerRequests() {
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);

  useEffect(() => {
    const controller = new AbortController();
    async function loadRequests() {
      setIsLoading(true);
      const query = new URLSearchParams({ search, status, sort });
      try {
        const response = await apiFetch(`/api/customer/collection-requests?${query}`, { signal: controller.signal });
        const payload = await response.json() as { requests?: unknown; message?: string };
        if (!response.ok) throw new Error(payload.message || "Your requests could not be loaded.");
        if (!controller.signal.aborted) {
          setRequests(Array.isArray(payload.requests) ? payload.requests as RequestRow[] : []);
          setError("");
        }
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Your requests could not be loaded.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void loadRequests();
    return () => controller.abort();
  }, [search, status, sort, reloadKey]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  }

  const pagination: CollectionPagination = { page: Math.min(page, Math.max(1, Math.ceil(requests.length / limit))), limit, total: requests.length, totalPages: Math.max(1, Math.ceil(requests.length / limit)) };
  const visibleRequests = requests.slice((pagination.page - 1) * limit, pagination.page * limit);

  return (
    <main className="dashboard-page requests-page">
      <div className="dashboard-shell requests-shell">
        <Link className="request-back-link" href="/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Customer dashboard</Link>
        <header className="requests-heading">
          <span className="dashboard-eyebrow"><ClipboardList size={15} aria-hidden="true" /> CUSTOMER COLLECTIONS</span>
          <h1>My collection requests.</h1>
          <p className="dashboard-description">Search your pickup history and follow each request from submission through recycling.</p>
        </header>

        <section className="requests-toolbar" aria-label="Search and filter requests">
          <form className="requests-search" onSubmit={submitSearch}>
            <Search size={18} aria-hidden="true" />
            <input aria-label="Search by request number" placeholder="Search request number" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} />
            <button type="submit">Search</button>
          </form>
          <label><SlidersHorizontal size={16} aria-hidden="true" /><span className="sr-only">Filter by status</span><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>{statusOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
          <label className="requests-sort-filter"><CalendarDays size={16} aria-hidden="true" /><span className="sr-only">Sort by request date</span><select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label>
        </section>

        {error && <div className="customer-dashboard-error" role="alert"><p>{error}</p><button type="button" onClick={() => setReloadKey((value) => value + 1)}>Try again</button></div>}
        <section className="requests-results" aria-label="Your requests" aria-busy={isLoading}>
          {isLoading ? <LoadingRows label="Loading your collection requests" />
            : <DataTable label="Your collection requests" emptyMessage={requests.length ? "No requests on this page." : "Your submitted requests will appear here."} rows={visibleRequests} columns={[
              { key: "request", label: "Request", render: (item) => <><strong>{item.requestNumber}</strong><small>Submitted {displayDate(item.createdAt)}</small></> },
              { key: "categories", label: "Waste categories", render: (item) => item.categoryNames.join(", ") || "Collection request" },
              { key: "pickup", label: "Pickup date", render: (item) => displayDate(item.pickupDate) },
              { key: "status", label: "Status", render: (item) => <span className={`request-status-badge ${statusTone(item.status)}`}>{item.status}</span> },
              { key: "fee", label: "Collection fee", render: (item) => <strong>{displayFee(item)}</strong> },
              { key: "action", label: "Details", render: (item) => <Link className="dashboard-table-action" href={`/dashboard/requests/${encodeURIComponent(item.id)}`}>View <ArrowRight size={14} aria-hidden="true" /></Link> },
            ]} />}
        </section>
        {!isLoading && !error && requests.length > 0 && <CollectionPaginationControls pagination={pagination} onPage={setPage} onLimit={(value) => { setLimit(value); setPage(1); }} />}
      </div>
    </main>
  );
}
