import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerRequestDetail } from "@/components/dashboard/customer-request-detail";

export const metadata: Metadata = {
  title: "Request Details | Greenloop",
  description: "View the status, pickup details, and collection summary for your request.",
};

async function CustomerRequestDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerRequestDetail requestId={id} />;
}

export default function CustomerRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="dashboard-page operator-workflow-page"><div className="dashboard-shell"><div className="requests-empty" role="status">Loading request details…</div></div></main>}>
      <CustomerRequestDetailContent params={params} />
    </Suspense>
  );
}
