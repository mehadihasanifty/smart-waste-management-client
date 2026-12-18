"use client";

import { useState } from "react";
import { ArrowUpRight, CreditCard, LoaderCircle } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { toast } from "sonner";

export function CustomerPaymentAction({ requestId, disabled = false }: { requestId: string; disabled?: boolean }) {
  const [isStarting, setIsStarting] = useState(false);

  async function startCheckout() {
    setIsStarting(true);
    try {
      const response = await apiFetch("/api/customer/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId }),
      });
      const payload = await response.json() as { url?: string; message?: string };
      if (!response.ok || !payload.url) throw new Error(payload.message || "Secure checkout could not be opened.");
      window.location.assign(payload.url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Secure checkout could not be opened.");
      setIsStarting(false);
    }
  }

  return <div className="workflow-payment-action">
    <div><strong>Ready to pay securely?</strong><p>Stripe will process the confirmed final fee. The request updates only after the backend verifies payment.</p></div>
    <button type="button" onClick={() => void startCheckout()} disabled={disabled || isStarting}>
      {isStarting ? <LoaderCircle className="workflow-payment-spinner" size={16} aria-hidden="true" /> : <CreditCard size={16} aria-hidden="true" />}
      {isStarting ? "Opening secure checkout…" : "Pay now"}
      {!isStarting && <ArrowUpRight size={15} aria-hidden="true" />}
    </button>
  </div>;
}
