import type { Metadata } from "next";
import { CustomerPaymentHistory } from "@/components/dashboard/customer-payment-history";

export const metadata: Metadata = {
  title: "Payment History | Greenloop",
  description: "Review the transactions linked to your collection requests.",
};

export default function CustomerPaymentsPage() {
  return <CustomerPaymentHistory />;
}
