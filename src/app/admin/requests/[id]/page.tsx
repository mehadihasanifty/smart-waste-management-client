import type { Metadata } from "next";
import { AdminRequestRecyclingDetails } from "@/components/dashboard/admin-collection-requests";

export const metadata: Metadata = { title: "Request Recycling Details | Greenloop" };

export default async function AdminRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminRequestRecyclingDetails requestId={id} />;
}
