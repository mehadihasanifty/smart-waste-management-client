import type { Metadata } from "next";
import { AdminCustomers } from "@/components/dashboard/admin/admin-customers";

export const metadata: Metadata = { title: "Customers | Wastoria" };

export default function AdminCustomersPage() {
  return <AdminCustomers />;
}
