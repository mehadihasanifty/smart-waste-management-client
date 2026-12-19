import type { ReactNode } from "react";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { ConfirmActionProvider } from "@/components/confirm-action";
import Footer from "@/components/footer";

export default function AdminWorkspaceLayout({ children }: { children: ReactNode }) {
  return <ConfirmActionProvider><DashboardLayout role="admin">{children}</DashboardLayout><Footer /></ConfirmActionProvider>;
}
