import type { Metadata } from "next";
import { PaymentReturn } from "@/components/dashboard/workflow/payment-return";

export const metadata: Metadata = {
  title: "Verify Payment | Wastoria",
  description: "Confirm the payment result for your collection request.",
};

export default async function PaymentReturnPage({ searchParams }: { searchParams: Promise<{ session_id?: string; request_id?: string; cancelled?: string }> }) {
  const query = await searchParams;
  return <PaymentReturn sessionId={query.session_id ?? ""} requestId={query.request_id ?? ""} cancelled={query.cancelled === "1"} />;
}
