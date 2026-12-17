import type { Metadata } from "next";
import { OperatorRecyclingWorkspace } from "@/components/dashboard/operator/operator-recycling-workspace";

export const metadata: Metadata = {
  title: "Waste Sorting & Recycling | Greenloop",
  description: "Record recycling and sorting outcomes for paid collections assigned to you.",
};

export default function OperatorRecyclingPage() {
  return <OperatorRecyclingWorkspace />;
}
