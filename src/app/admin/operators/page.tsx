import type { Metadata } from "next";
import { AdminOperators } from "@/components/dashboard/admin/admin-operators";

export const metadata: Metadata = { title: "Manage Operators | Wastoria" };

export default function AdminOperatorsPage() {
  return <AdminOperators />;
}
