import type { Metadata } from "next";
import { OperatorRequestWorkflow } from "@/components/dashboard/operator/operator-request-workflow";

export const metadata: Metadata = {
  title: "Manage Collection | Greenloop",
  description: "Confirm the pickup schedule and record collected waste for an assigned request.",
};

export default async function OperatorRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OperatorRequestWorkflow requestId={id} />;
}
