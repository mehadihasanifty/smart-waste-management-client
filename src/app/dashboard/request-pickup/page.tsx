import type { Metadata } from "next";
import { RequestPickupForm } from "@/components/dashboard/request-pickup-form";

export const metadata: Metadata = {
  title: "Request a Pickup | Greenloop",
  description: "Create a waste collection request for active categories and service areas.",
};

export default function RequestPickupPage() {
  return <RequestPickupForm />;
}
