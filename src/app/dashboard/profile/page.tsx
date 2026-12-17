import type { Metadata } from "next";
import { CustomerProfile } from "@/components/dashboard/customer-profile";

export const metadata: Metadata = {
  title: "Customer Profile | Greenloop",
  description: "View and update your Greenloop customer profile.",
};

export default function CustomerProfilePage() {
  return <CustomerProfile />;
}
