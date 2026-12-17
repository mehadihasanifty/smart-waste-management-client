import type { Metadata } from "next";
import { AdminRequestDetailsPage } from "@/components/dashboard/admin/admin-collection-requests";

export const metadata: Metadata = { title: "Request Recycling Details | Greenloop" };

export default async function AdminRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminRequestDetailsPage requestId={id} />;
}
