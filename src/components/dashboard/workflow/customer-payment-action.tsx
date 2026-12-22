"use client";

import { useState } from "react";
import { ArrowUpRight, Banknote, CreditCard, LoaderCircle } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { toast } from "sonner";

export function CustomerPaymentAction({ requestId, disabled = false, cashPending = false, amount = null, currency = "BDT" }: { requestId: string; disabled?: boolean; cashPending?: boolean; amount?: number | null; currency?: string | null }) {
  const [isStarting, setIsStarting] = useState(false);
  const [isRequestingCash, setIsRequestingCash] = useState(false);
  const cardMinimumNotMet = currency?.toUpperCase() === "BDT" && amount !== null && amount < 63;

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

  async function requestCashPayment() {
    setIsRequestingCash(true);
    try {
      const response = await apiFetch("/api/customer/payments/cash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId }),
      });
      const payload = await response.json() as { message?: string };
      if (!response.ok) throw new Error(payload.message || "Cash payment could not be requested.");
      toast.success(payload.message || "Cash payment requested. The Operator must confirm receipt.");
      window.location.reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cash payment could not be requested.");
      setIsRequestingCash(false);
    }
  }

  return <div className="workflow-payment-action">
    <div><strong>{cashPending ? "Cash payment awaiting confirmation" : "Choose how to pay"}</strong><p>{cashPending ? "Pay the assigned Operator in person. Your request will be marked paid after they confirm receiving the exact final fee." : "Pay by card through Stripe, or choose cash and pay the assigned Operator in person."}</p></div>
    {cashPending ? <div className="workflow-cash-pending" role="status">Cash requested · Waiting for Operator confirmation</div> : <div className="workflow-payment-options">
      <button type="button" onClick={() => void startCheckout()} disabled={disabled || cardMinimumNotMet || isStarting || isRequestingCash}>
        {isStarting ? <LoaderCircle className="workflow-payment-spinner" size={16} aria-hidden="true" /> : <CreditCard size={16} aria-hidden="true" />}
        {isStarting ? "Opening secure checkout…" : cardMinimumNotMet ? "Card unavailable below ৳63" : "Pay by card"}
        {!isStarting && <ArrowUpRight size={15} aria-hidden="true" />}
      </button>
      <button className="workflow-cash-button" type="button" onClick={() => void requestCashPayment()} disabled={disabled || isStarting || isRequestingCash}>
        {isRequestingCash ? <LoaderCircle className="workflow-payment-spinner" size={16} aria-hidden="true" /> : <Banknote size={16} aria-hidden="true" />}
        {isRequestingCash ? "Requesting cash payment…" : "Pay by cash"}
      </button>
      {cardMinimumNotMet && <p className="workflow-card-minimum-note" role="note">Stripe requires a card payment of about ৳63 or more. Your confirmed fee stays unchanged; choose cash for this request.</p>}
    </div>}
  </div>;
}
