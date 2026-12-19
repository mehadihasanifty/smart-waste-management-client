import type { Metadata } from "next";
import { AdminProfile } from "@/components/dashboard/admin/admin-profile";

export const metadata: Metadata = { title: "Admin Profile | Wastoria" };

export default function AdminProfilePage() {
  return <AdminProfile />;
}
