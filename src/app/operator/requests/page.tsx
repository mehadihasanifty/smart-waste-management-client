import type { Metadata } from "next";
import { OperatorAssignedRequests } from "@/components/dashboard/operator/operator-assigned-requests";

export const metadata: Metadata = {
  title: "My Assigned Requests | Greenloop",
  description: "View waste collection requests assigned to your operator account.",
};

export default function OperatorRequestsPage() {
  return <OperatorAssignedRequests />;
}
