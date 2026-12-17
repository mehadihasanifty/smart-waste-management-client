"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ClipboardList, RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/api-client";

type AdminRequestRow = { id: string; requestNumber: string; status: string; paymentStatus: string; processingStatus: "PENDING" | "PROCESSED"; updatedAt: string | null };

export function AdminCollectionRequests() {
  const [requests, setRequests] = useState<AdminRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    void apiFetch("/api/admin/requests", { signal: controller.signal }).then(async (response) => {
      const payload = await response.json() as { requests?: AdminRequestRow[]; message?: string };
      if (!response.ok) throw new Error(payload.message || "Requests could not be loaded.");
      if (!controller.signal.aborted) { setRequests(payload.requests ?? []); setError(""); }
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Requests could not be loaded.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [reload]);

  return <main className="dashboard-page operator-workflow-page"><div className="dashboard-shell operator-workflow-shell"><Link className="request-back-link" href="/admin/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Admin dashboard</Link><header className="operator-workflow-heading"><div><span className="dashboard-eyebrow"><ClipboardList size={15} aria-hidden="true" /> ADMIN WORKSPACE</span><h1>Collection requests.</h1><p className="dashboard-description">Review collection progress and the recycling outcome recorded for each request.</p></div></header>{error && <div className="request-form-error" role="alert">{error}<button type="button" onClick={() => setReload((value) => value + 1)}><RefreshCw size={14} aria-hidden="true" /> Try again</button></div>}{loading ? <div className="requests-empty" role="status"><span className="request-spinner" />Loading collection requests…</div> : requests.length ? <div className="admin-request-list">{requests.map((item) => <article className="operator-workflow-card admin-request-row" key={item.id}><div><span>REQUEST · {item.status}</span><h2>{item.requestNumber}</h2><p>Payment: {item.paymentStatus} · Processing: <strong>{item.processingStatus}</strong></p></div><Link className="operator-open-request" href={`/admin/requests/${encodeURIComponent(item.id)}`}>View recycling details <ArrowRight size={14} aria-hidden="true" /></Link></article>)}</div> : <div className="operator-recycling-empty"><span><ClipboardList size={22} aria-hidden="true" /></span><h2>No collection requests yet</h2><p>Requests will appear here when Customers submit collection requests.</p></div>}</div></main>;
}

type AdminCategory = { itemIndex: number; categoryName: string; actualWeightKg: number | null; processingStatus: "PENDING" | "PROCESSED"; recycling: { recyclableWeightKg: number | null; nonRecyclableWeightKg: number | null; recyclingCenter: { name: string; city: string; address: string } | null; processingNotes: string; processedAt: string | null } | null };
type AdminRequestDetails = { id: string; requestNumber: string; status: string; paymentStatus: string; processingStatus: "PENDING" | "PROCESSED"; categories: AdminCategory[] };

function weight(value: number | null) { return value === null ? "Not recorded" : `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)} kg`; }

export function AdminRequestRecyclingDetails({ requestId }: { requestId: string }) {
  const [record, setRecord] = useState<AdminRequestDetails | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    void apiFetch(`/api/admin/requests/${encodeURIComponent(requestId)}`, { signal: controller.signal }).then(async (response) => {
      const payload = await response.json() as { request?: AdminRequestDetails; message?: string };
      if (!response.ok || !payload.request) throw new Error(payload.message || "Request details could not be loaded.");
      if (!controller.signal.aborted) { setRecord(payload.request); setError(""); }
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Request details could not be loaded.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [requestId, reload]);

  return <main className="dashboard-page operator-workflow-page"><div className="dashboard-shell operator-workflow-shell"><Link className="request-back-link" href="/admin/requests"><ArrowLeft size={15} aria-hidden="true" /> All requests</Link>{error && <div className="request-form-error" role="alert">{error}<button type="button" onClick={() => setReload((value) => value + 1)}><RefreshCw size={14} aria-hidden="true" /> Try again</button></div>}{loading ? <div className="requests-empty" role="status"><span className="request-spinner" />Loading request details…</div> : record && <><header className="operator-workflow-heading"><div><span className="dashboard-eyebrow"><ClipboardList size={15} aria-hidden="true" /> ADMIN REQUEST REVIEW</span><h1>{record.requestNumber}</h1><p className="dashboard-description">Request status: {record.status} · Payment status: {record.paymentStatus}</p></div><span className={`recycling-processing-badge ${record.processingStatus === "PROCESSED" ? "processed" : "pending"}`}>{record.processingStatus}</span></header><section className="operator-workflow-card"><header className="operator-workflow-card-heading"><div><span>WASTE SORTING</span><h2>Recycling and processing details</h2></div></header>{record.categories.length ? <div className="admin-recycling-details">{record.categories.map((category) => <article key={category.itemIndex}><header><strong>{category.categoryName}</strong><span className={`recycling-processing-badge ${category.processingStatus === "PROCESSED" ? "processed" : "pending"}`}>{category.processingStatus}</span></header><div><span>Actual collected<strong>{weight(category.actualWeightKg)}</strong></span><span>Recyclable<strong>{weight(category.recycling?.recyclableWeightKg ?? null)}</strong></span><span>Non-recyclable<strong>{weight(category.recycling?.nonRecyclableWeightKg ?? null)}</strong></span></div>{category.recycling?.recyclingCenter && <p><strong>Recycling center:</strong> {category.recycling.recyclingCenter.name}{category.recycling.recyclingCenter.city ? ` · ${category.recycling.recyclingCenter.city}` : ""}{category.recycling.recyclingCenter.address ? ` · ${category.recycling.recyclingCenter.address}` : ""}</p>}{category.recycling?.processingNotes && <p>{category.recycling.processingNotes}</p>}</article>)}</div> : <p className="request-detail-muted">No waste categories are attached to this request.</p>}</section></>}</div></main>;
}
