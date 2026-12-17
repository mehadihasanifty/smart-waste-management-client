import type { Metadata } from "next";
import { OperatorDashboardOverview } from "@/components/dashboard/operator/operator-dashboard-overview";

export const metadata: Metadata = {
  title: "Operator Dashboard | Greenloop",
  description: "Review your assigned waste collection overview.",
};

export default function OperatorDashboardPage() {
  return <OperatorDashboardOverview />;
}
