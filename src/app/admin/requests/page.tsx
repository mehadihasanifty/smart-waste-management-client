import type { Metadata } from "next";
import { AdminCollectionRequests } from "@/components/dashboard/admin/admin-collection-requests";

export const metadata: Metadata = { title: "Collection Requests | Greenloop" };

export default function AdminRequestsPage() {
  return <AdminCollectionRequests />;
}
