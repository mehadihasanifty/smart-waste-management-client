"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, CircleAlert, CreditCard, LoaderCircle, RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/api-client";

type VerifyState = "checking" | "paid" | "pending" | "cancelled" | "error";

export function PaymentReturn({ sessionId, requestId, cancelled = false }: { sessionId: string; requestId: string; cancelled?: boolean }) {
  const [state, setState] = useState<VerifyState>(cancelled ? "cancelled" : sessionId ? "checking" : "error");
  const [message, setMessage] = useState(cancelled ? "You cancelled Checkout. No payment was recorded, and you can safely try again." : sessionId ? "Verifying your payment with Stripe…" : "The checkout session is missing from this link.");
  const [attempt, setAttempt] = useState(0);

  const verify = useCallback(async () => {
    if (!sessionId || cancelled) return;
    try {
      const response = await apiFetch("/api/customer/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const payload = await response.json() as { paid?: boolean; message?: string };
      if (response.status === 202) {
        setState("pending");
        setMessage(payload.message || "Payment is still being confirmed. Check again in a moment.");
        return;
      }
      if (!response.ok || !payload.paid) throw new Error(payload.message || "Payment could not be verified.");
      setState("paid");
      setMessage(payload.message || "Payment verified and recorded successfully.");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Payment could not be verified.");
    }
  }, [sessionId, cancelled]);

  useEffect(() => {
    if (!sessionId || cancelled) return;

    // Schedule the API verification outside the effect's synchronous phase.
    const timer = window.setTimeout(() => { void verify(); }, 0);
    return () => window.clearTimeout(timer);
  }, [sessionId, cancelled, verify, attempt]);

  return <main className="dashboard-page workflow-payment-return-page">
    <section className={`workflow-payment-result ${state}`} aria-live="polite">
      <span className="workflow-payment-result-icon">{state === "checking" ? <LoaderCircle className="workflow-payment-spinner" size={24} /> : state === "paid" ? <CheckCircle2 size={25} /> : state === "pending" ? <CreditCard size={24} /> : state === "cancelled" ? <ArrowLeft size={24} /> : <CircleAlert size={24} />}</span>
      <span className="dashboard-eyebrow">COLLECTION PAYMENT</span>
      <h1>{state === "paid" ? "Payment confirmed." : state === "checking" ? "Checking your payment." : state === "pending" ? "Payment is processing." : state === "cancelled" ? "Checkout cancelled." : "Payment needs attention."}</h1>
      <p>{message}</p>
      {(state === "paid" || state === "cancelled") && requestId ? <Link href={`/dashboard/requests/${encodeURIComponent(requestId)}`} className="customer-new-request-link">{state === "paid" ? "View your request" : "Return to your request and retry"} <ArrowLeft size={15} aria-hidden="true" /></Link> : null}
      {(state === "pending" || state === "error") && <button type="button" className="workflow-payment-retry" onClick={() => { setState("checking"); setMessage("Verifying your payment with Stripe…"); setAttempt((current) => current + 1); }} disabled={!sessionId}><RefreshCw size={15} aria-hidden="true" /> Try verification again</button>}
      {state !== "paid" && <Link className="request-back-link workflow-payment-back" href={requestId ? `/dashboard/requests/${encodeURIComponent(requestId)}` : "/dashboard/payments"}><ArrowLeft size={15} aria-hidden="true" /> Back to your request</Link>}
    </section>
  </main>;
}
