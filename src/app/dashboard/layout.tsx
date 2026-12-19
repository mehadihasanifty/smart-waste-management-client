import type { ReactNode } from "react";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import Footer from "@/components/footer";

export default function CustomerWorkspaceLayout({ children }: { children: ReactNode }) {
  return <><DashboardLayout role="customer">{children}</DashboardLayout><Footer /></>;
}
