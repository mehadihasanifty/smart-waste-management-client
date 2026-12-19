"use client";

import { LoadingRows } from "@/components/status/loading-rows";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  Clock3,
  Leaf,
  RefreshCw,
  Scale,
  Truck,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";

type CustomerDashboardOverview = {
  stats: {
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedCollections: number;
    totalWasteCollectedKg: number;
    totalAmountPaid: number;
    currency: string | null;
  };
  statusOverview: { pending: number; scheduled: number; completed: number; other: number };
  recentRequests: Array<{
    id: string;
    reference: string;
    category: string;
    status: string;
    createdAt: string | null;
    pickupDate: string | null;
  }>;
};

const statusRows = [
  { key: "pending", label: "Pending", color: "pending" },
  { key: "scheduled", label: "Scheduled", color: "scheduled" },
  { key: "completed", label: "Completed", color: "completed" },
  { key: "other", label: "Other updates", color: "other" },
] as const;

function displayNumber(value: number, maximumFractionDigits = 0) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits }).format(value);
}

function displayDate(value: string | null) {
  if (!value) return "Date not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date not set" : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function statusClass(status: string) {
  const normalized = status.toLowerCase().replace(/[_-]+/g, " ");
  if (["completed", "collected", "done"].includes(normalized)) return "completed";
  if (["scheduled", "pickup scheduled", "confirmed", "assigned", "approved", "in progress"].includes(normalized)) return "scheduled";
  if (["pending", "requested", "awaiting approval", "pending approval"].includes(normalized)) return "pending";
  return "other";
}

function SummaryCard({
  label,
  value,
  caption,
  icon: Icon,
  tone,
  href,
}: {
  label: string;
  value: string;
  caption: string;
  icon: typeof ClipboardList;
  tone: string;
  href: string;
}) {
  return (
    <Link className="customer-stat-card customer-stat-card-link" href={href}>
      <div className={`customer-stat-icon ${tone}`}><Icon size={19} strokeWidth={1.8} aria-hidden="true" /></div>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{caption}</span>
    </Link>
  );
}

export function CustomerDashboard() {
  const [overview, setOverview] = useState<CustomerDashboardOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOverview() {
      try {
        const response = await apiFetch("/api/customer/dashboard/overview", { signal: controller.signal });
        if (!response.ok) {
          const payload = await response.json().catch(() => null) as { message?: string } | null;
          const message = response.status === 403
            ? "This dashboard is only available to customer accounts. Sign in with a Customer account to continue."
            : payload?.message || "Your dashboard data could not be loaded. Please try again.";
          throw new Error(message);
        }
        const data = await response.json() as CustomerDashboardOverview;
        if (!controller.signal.aborted) {
          setOverview(data);
          setError("");
        }
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Your dashboard data could not be loaded.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadOverview();
    return () => controller.abort();
  }, [reloadKey]);

  const stats = overview?.stats;
  const statusTotal = overview
    ? Object.values(overview.statusOverview).reduce((total, count) => total + count, 0)
    : 0;

  return (
    <main className="dashboard-page customer-dashboard-page">
      <div className="dashboard-shell customer-dashboard-shell">
        <div className="customer-dashboard-heading">
          <div>
            <span className="dashboard-eyebrow"><Leaf size={15} aria-hidden="true" /> CUSTOMER WORKSPACE</span>
            <h1>Your collection hub</h1>
            <p className="dashboard-description">Track your pickups, collection progress, and payment totals from one place.</p>
          </div>
          <div className="customer-dashboard-actions">
            <Link className="customer-browse-link" href="/waste-categories">Browse categories <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link className="customer-new-request-link" href="/dashboard/request-pickup">Request a pickup <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link className="customer-shortcut-link" href="/dashboard/requests">My requests</Link>
            <Link className="customer-shortcut-link" href="/dashboard/payments">Payment history</Link>
            <Link className="customer-shortcut-link" href="/dashboard/profile">Profile</Link>
          </div>
        </div>

        {error ? (
          <div className="customer-dashboard-error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={() => { setIsLoading(true); setReloadKey((value) => value + 1); }}>
              <RefreshCw size={15} aria-hidden="true" /> Try again
            </button>
          </div>
        ) : (
          <>
            <section className="customer-stat-grid" aria-label="Your collection summary" aria-busy={isLoading}>
              <SummaryCard label="Total requests" value={isLoading ? "—" : displayNumber(stats?.totalRequests ?? 0)} caption="All your requests" icon={ClipboardList} tone="green" href="/dashboard/requests" />
              <SummaryCard label="Pending requests" value={isLoading ? "—" : displayNumber(stats?.pendingRequests ?? 0)} caption="Waiting for review" icon={Clock3} tone="amber" href="/dashboard/requests?status=requested" />
              <SummaryCard label="Scheduled pickups" value={isLoading ? "—" : displayNumber(stats?.scheduledPickups ?? 0)} caption="Pickup arranged" icon={CalendarDays} tone="blue" href="/dashboard/requests?status=scheduled" />
              <SummaryCard label="Completed collections" value={isLoading ? "—" : displayNumber(stats?.completedCollections ?? 0)} caption="Successfully collected" icon={CheckCircle2} tone="mint" href="/dashboard/requests?status=completed" />
              <SummaryCard label="Total waste collected" value={isLoading ? "—" : `${displayNumber(stats?.totalWasteCollectedKg ?? 0, 2)} kg`} caption="From completed requests" icon={Scale} tone="violet" href="/dashboard/requests?status=completed" />
              <SummaryCard label="Total amount paid" value={isLoading ? "—" : `${stats?.currency ? `${stats.currency} ` : ""}${displayNumber(stats?.totalAmountPaid ?? 0, 2)}`} caption="Payments marked as paid" icon={CircleDollarSign} tone="rose" href="/dashboard/payments" />
            </section>

            <div className="customer-dashboard-columns">
              <section className="customer-panel customer-recent-panel" aria-labelledby="recent-requests-title">
                <div className="customer-panel-heading">
                  <div><span>YOUR ACTIVITY</span><h2 id="recent-requests-title">Recent requests</h2></div>
                  <Link className="customer-view-all-link" href="/dashboard/requests">View all <ArrowRight size={14} aria-hidden="true" /></Link>
                </div>
                {isLoading ? (
                  <LoadingRows label="Loading your requests" />
                ) : overview?.recentRequests.length ? (
                  <div className="customer-request-list">
                    {overview.recentRequests.map((item) => (
                      <article className="customer-request-row" key={item.id}>
                        <span className="customer-request-mark"><Truck size={17} aria-hidden="true" /></span>
                        <div className="customer-request-main">
                          <strong>{item.category || "Collection request"}</strong>
                          <span>{item.reference || `Request ${item.id.slice(-6)}`} · {displayDate(item.createdAt)}</span>
                        </div>
                        <div className="customer-request-meta">
                          <span className={`customer-status ${statusClass(item.status)}`}>{item.status}</span>
                          <small>{item.pickupDate ? `Pickup ${displayDate(item.pickupDate)}` : "Pickup date pending"}</small>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="customer-empty-state">
                    <span><ClipboardList size={21} aria-hidden="true" /></span>
                    <strong>No collection requests yet</strong>
                    <p>Your requests will appear here when they are submitted.</p>
                  </div>
                )}
              </section>

              <section className="customer-panel customer-status-panel" aria-labelledby="request-status-title">
                <div className="customer-panel-heading">
                  <div><span>REQUEST STATUS</span><h2 id="request-status-title">Status overview</h2></div>
                  <span className="customer-panel-count">{isLoading ? "—" : displayNumber(statusTotal)}</span>
                </div>
                <div className="customer-status-list" aria-busy={isLoading}>
                  {statusRows.map((row) => {
                    const count = overview?.statusOverview[row.key] ?? 0;
                    const width = statusTotal > 0 ? `${(count / statusTotal) * 100}%` : "0%";
                    return (
                      <div className="customer-status-row" key={row.key}>
                        <div className="customer-status-row-top"><span><i className={row.color} />{row.label}</span><strong>{isLoading ? "—" : displayNumber(count)}</strong></div>
                        <div className="customer-status-track"><span className={row.color} style={{ width: isLoading ? "35%" : width }} /></div>
                      </div>
                    );
                  })}
                </div>
                <p className="customer-status-footnote">Overview is calculated from requests linked to your customer account.</p>
              </section>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
