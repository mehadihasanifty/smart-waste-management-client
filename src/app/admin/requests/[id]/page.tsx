import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminRequestDetailsPage } from "@/components/dashboard/admin/admin-collection-requests";

export const metadata: Metadata = { title: "Request Recycling Details | Greenloop" };

async function AdminRequestContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminRequestDetailsPage requestId={id} />;
}

export default function AdminRequestPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="dashboard-page operator-workflow-page"><div className="dashboard-shell"><div className="requests-empty" role="status">Loading collection request…</div></div></main>}>
      <AdminRequestContent params={params} />
    </Suspense>
  );
}
