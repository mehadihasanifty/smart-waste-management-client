import type { Metadata } from "next";
import { CustomerRequestDetail } from "@/components/dashboard/customer-request-detail";

export const metadata: Metadata = {
  title: "Request Details | Greenloop",
  description: "View the status, pickup details, and collection summary for your request.",
};

export default async function CustomerRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerRequestDetail requestId={id} />;
}
