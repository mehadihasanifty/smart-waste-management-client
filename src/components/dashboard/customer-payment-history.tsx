"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CircleDollarSign, CreditCard, ReceiptText, RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/api-client";

type PaymentRecord = {
  id: string;
  requestId: string;
  requestNumber: string;
  transactionId: string | null;
  amount: number | null;
  currency: string | null;
  method: string;
  paymentDate: string | null;
  status: string;
  reference: string;
};

function statusTone(status: string) {
  const value = status.toLowerCase().replace(/[_-]+/g, " ");
  if (["paid", "succeeded", "captured", "complete", "completed"].includes(value)) return "completed";
  if (["failed", "cancelled", "canceled", "refunded", "rejected"].includes(value)) return "cancelled";
  if (["pending", "processing", "initiated", "unpaid"].includes(value)) return "pending";
  return "other";
}

function displayDate(value: string | null) {
  if (!value) return "Date not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date not recorded" : date.toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function displayAmount(amount: number | null, currency: string | null) {
  if (amount === null) return "Not recorded";
  return `${currency ? `${currency} ` : ""}${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(amount)}`;
}

export function CustomerPaymentHistory() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadPayments() {
      setIsLoading(true);
      try {
        const response = await apiFetch("/api/customer/payments", { signal: controller.signal });
        const payload = await response.json() as { payments?: unknown; message?: string };
        if (!response.ok) throw new Error(payload.message || "Your payment history could not be loaded.");
        if (!controller.signal.aborted) {
          setPayments(Array.isArray(payload.payments) ? payload.payments as PaymentRecord[] : []);
          setError("");
        }
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Your payment history could not be loaded.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void loadPayments();
    return () => controller.abort();
  }, [reloadKey]);

  return (
    <main className="dashboard-page payments-page">
      <div className="dashboard-shell payments-shell">
        <Link className="request-back-link" href="/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Customer dashboard</Link>
        <header className="payments-heading"><span className="dashboard-eyebrow"><CircleDollarSign size={15} aria-hidden="true" /> CUSTOMER ACCOUNT</span><h1>Payment history.</h1><p className="dashboard-description">Transactions associated with your collection requests, in one clear record.</p></header>

        {error && <div className="customer-dashboard-error" role="alert"><p>{error}</p><button type="button" onClick={() => setReloadKey((value) => value + 1)}><RefreshCw size={15} aria-hidden="true" /> Try again</button></div>}
        <section className="payment-history-list" aria-label="Your payment records" aria-busy={isLoading}>
          {isLoading ? <div className="requests-empty" role="status"><span className="request-spinner" />Loading your payments…</div>
            : payments.length ? payments.map((payment) => {
              const expanded = expandedId === payment.id;
              return <article className="payment-record-card" key={payment.id}>
                <div className="payment-record-top"><div className="payment-record-symbol"><CreditCard size={18} aria-hidden="true" /></div><div className="payment-record-reference"><span>REQUEST NUMBER</span><Link href={`/dashboard/requests/${encodeURIComponent(payment.requestId)}`}>{payment.requestNumber}</Link></div><strong className="payment-record-amount">{displayAmount(payment.amount, payment.currency)}</strong><span className={`request-status-badge ${statusTone(payment.status)}`}>{payment.status}</span></div>
                <div className="payment-record-meta"><div><span>Transaction ID</span><strong>{payment.transactionId || "Not assigned"}</strong></div><div><span>Payment method</span><strong>{payment.method}</strong></div><div><span>Payment date</span><strong>{displayDate(payment.paymentDate)}</strong></div><div><span>Payment status</span><strong>{payment.status}</strong></div></div>
                <button className="payment-detail-toggle" type="button" aria-expanded={expanded} onClick={() => setExpandedId(expanded ? null : payment.id)}><ReceiptText size={15} aria-hidden="true" />{expanded ? "Hide transaction details" : "View details"}<ArrowRight size={14} aria-hidden="true" /></button>
                {expanded && <div className="payment-detail-expanded"><div><span>Request</span><strong>{payment.requestNumber}</strong></div><div><span>Transaction reference</span><strong>{payment.transactionId || payment.reference || "No transaction reference recorded"}</strong></div><div><span>Amount recorded</span><strong>{displayAmount(payment.amount, payment.currency)}</strong></div><div><span>Recorded date</span><strong>{displayDate(payment.paymentDate)}</strong></div><Link href={`/dashboard/requests/${encodeURIComponent(payment.requestId)}`}>Open collection request <ArrowRight size={14} aria-hidden="true" /></Link></div>}
              </article>;
            }) : <div className="requests-empty"><span><CircleDollarSign size={24} aria-hidden="true" /></span><strong>No payment records yet</strong><p>Payment transactions linked to your collection requests will appear here.</p><Link className="customer-new-request-link" href="/dashboard/requests">View collection requests <ArrowRight size={16} aria-hidden="true" /></Link></div>}
        </section>
      </div>
    </main>
  );
}
