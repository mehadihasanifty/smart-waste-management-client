"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, CircleAlert, CreditCard, LoaderCircle, RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/api-client";

type VerifyState = "checking" | "paid" | "pending" | "error";

export function PaymentReturn({ sessionId, requestId }: { sessionId: string; requestId: string }) {
  const [state, setState] = useState<VerifyState>(sessionId ? "checking" : "error");
  const [message, setMessage] = useState(sessionId ? "Verifying your payment with Stripe…" : "The checkout session is missing from this link.");
  const [attempt, setAttempt] = useState(0);

  const verify = useCallback(async () => {
    if (!sessionId) return;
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
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId) return;

    // Schedule the API verification outside the effect's synchronous phase.
    const timer = window.setTimeout(() => { void verify(); }, 0);
    return () => window.clearTimeout(timer);
  }, [sessionId, verify, attempt]);

  return <main className="dashboard-page workflow-payment-return-page">
    <section className={`workflow-payment-result ${state}`} aria-live="polite">
      <span className="workflow-payment-result-icon">{state === "checking" ? <LoaderCircle className="workflow-payment-spinner" size={24} /> : state === "paid" ? <CheckCircle2 size={25} /> : state === "pending" ? <CreditCard size={24} /> : <CircleAlert size={24} />}</span>
      <span className="dashboard-eyebrow">COLLECTION PAYMENT</span>
      <h1>{state === "paid" ? "Payment confirmed." : state === "checking" ? "Checking your payment." : state === "pending" ? "Payment is processing." : "Payment needs attention."}</h1>
      <p>{message}</p>
      {state === "paid" && requestId ? <Link href={`/dashboard/requests/${encodeURIComponent(requestId)}`} className="customer-new-request-link">View your request <ArrowLeft size={15} aria-hidden="true" /></Link> : null}
      {(state === "pending" || state === "error") && <button type="button" className="workflow-payment-retry" onClick={() => { setState("checking"); setMessage("Verifying your payment with Stripe…"); setAttempt((current) => current + 1); }} disabled={!sessionId}><RefreshCw size={15} aria-hidden="true" /> Try verification again</button>}
      {state !== "paid" && <Link className="request-back-link workflow-payment-back" href={requestId ? `/dashboard/requests/${encodeURIComponent(requestId)}` : "/dashboard/payments"}><ArrowLeft size={15} aria-hidden="true" /> Back to your request</Link>}
    </section>
  </main>;
}
