import type { ReactNode } from "react";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import Footer from "@/components/footer";

export default function OperatorWorkspaceLayout({ children }: { children: ReactNode }) {
  return <><DashboardLayout role="operator">{children}</DashboardLayout><Footer /></>;
}
