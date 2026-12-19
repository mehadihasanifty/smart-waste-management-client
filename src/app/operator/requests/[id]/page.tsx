import type { Metadata } from "next";
import { Suspense } from "react";
import { OperatorRequestWorkflow } from "@/components/dashboard/operator/operator-request-workflow";

export const metadata: Metadata = {
  title: "Manage Collection | Greenloop",
  description: "Confirm the pickup schedule and record collected waste for an assigned request.",
};

async function OperatorRequestContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OperatorRequestWorkflow requestId={id} />;
}

export default function OperatorRequestPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="dashboard-page operator-workflow-page"><div className="dashboard-shell"><div className="requests-empty" role="status">Loading collection request…</div></div></main>}>
      <OperatorRequestContent params={params} />
    </Suspense>
  );
}
