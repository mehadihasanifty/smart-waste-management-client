import type { ReactNode } from "react";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";

export default function CustomerWorkspaceLayout({ children }: { children: ReactNode }) {
  return <DashboardLayout role="customer">{children}</DashboardLayout>;
}
