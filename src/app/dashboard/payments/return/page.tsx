import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentReturn } from "@/components/dashboard/workflow/payment-return";
import { PaymentReturnQuery } from "@/components/dashboard/workflow/payment-return-query";

export const metadata: Metadata = {
  title: "Verify Payment | Wastoria",
  description: "Confirm the payment result for your collection request.",
};

// This return route reads Checkout query parameters and verifies the result;
// opt out of an instant shell for this URL-dependent page.
export const instant = false;

export default function PaymentReturnPage() {
  return <Suspense fallback={<main className="dashboard-page workflow-payment-return-page"><section className="workflow-payment-result checking" aria-live="polite"><span className="dashboard-eyebrow">COLLECTION PAYMENT</span><h1>Preparing payment verification.</h1><p>Loading your secure payment result…</p></section></main>}>
    <PaymentReturnQuery />
  </Suspense>;
}
