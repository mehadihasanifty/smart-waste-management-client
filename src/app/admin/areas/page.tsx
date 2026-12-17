import type { Metadata } from "next";
import { AdminServiceAreas } from "@/components/dashboard/admin/admin-service-areas";

export const metadata: Metadata = { title: "Manage Collection Areas | Wastoria" };

export default function AdminAreasPage() {
  return <AdminServiceAreas />;
}
