import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminCollectionRequests } from "@/components/dashboard/admin/admin-collection-requests";

export const metadata: Metadata = { title: "Collection Requests | Greenloop" };

const requestStatuses = new Set(["requested", "approved", "scheduled", "collected", "awaiting payment", "paid", "completed", "rejected", "cancelled"]);
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function AdminRequestsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<main className="dashboard-page operator-workflow-page"><div className="dashboard-shell"><div className="requests-empty" role="status">Loading collection requests…</div></div></main>}>
      <AdminRequestsFromSearch searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminRequestsFromSearch({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const statusParam = Array.isArray(params.status) ? params.status[0] : params.status;
  const paymentParam = Array.isArray(params.paymentStatus) ? params.paymentStatus[0] : params.paymentStatus;
  const requestedStatus = statusParam?.toLowerCase().replace(/[_-]+/g, " ") ?? "all";
  const initialStatus = requestStatuses.has(requestedStatus) ? requestedStatus : "all";
  const requestedPaymentStatus = paymentParam?.toLowerCase() ?? "all";
  const initialPaymentStatus = ["unpaid", "pending", "paid", "failed"].includes(requestedPaymentStatus) ? requestedPaymentStatus : "all";
  return <AdminCollectionRequests key={`${initialStatus}:${initialPaymentStatus}`} initialStatus={initialStatus} initialPaymentStatus={initialPaymentStatus} />;
}
