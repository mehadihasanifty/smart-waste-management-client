"use client";

import { useSearchParams } from "next/navigation";
import { PaymentReturn } from "@/components/dashboard/workflow/payment-return";

export function PaymentReturnQuery() {
  const searchParams = useSearchParams();
  return <PaymentReturn
    sessionId={searchParams.get("session_id") ?? ""}
    requestId={searchParams.get("request_id") ?? ""}
    cancelled={searchParams.get("cancelled") === "1"}
  />;
}
