import type { Metadata } from "next";
import { CustomerRequests } from "@/components/dashboard/customer-requests";

export const metadata: Metadata = {
  title: "My Collection Requests | Greenloop",
  description: "Search and track your waste collection requests.",
};

export default function CustomerRequestsPage() {
  return <CustomerRequests />;
}
