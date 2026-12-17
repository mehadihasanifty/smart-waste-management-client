import type { Metadata } from "next";
import { AdminWasteCategories } from "@/components/dashboard/admin/admin-waste-categories";

export const metadata: Metadata = { title: "Manage Waste Categories | Wastoria" };

export default function AdminCategoriesPage() {
  return <AdminWasteCategories />;
}
