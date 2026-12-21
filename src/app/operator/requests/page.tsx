import type { Metadata } from "next";
import { Suspense } from "react";
import { OperatorAssignedRequests } from "@/components/dashboard/operator/operator-assigned-requests";

export const metadata: Metadata = {
  title: "My Assigned Requests | Greenloop",
  description: "View waste collection requests assigned to your operator account.",
};

export default function OperatorRequestsPage() {
  return <Suspense fallback={<main className="dashboard-page operator-requests-page"><div className="requests-empty" role="status"><span className="request-spinner" />Loading your assigned requests…</div></main>}><OperatorAssignedRequests /></Suspense>;
}
