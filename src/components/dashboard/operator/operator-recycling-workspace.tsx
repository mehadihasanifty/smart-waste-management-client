"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, ClipboardCheck, Leaf, Recycle, Scale } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";

type RecyclingCenter = { id: string; name: string; city: string; address: string };
type SavedRecyclingCenter = { id: string | null; name: string; city: string; address: string };
type RecyclingRecord = {
  actualWeightKg: number | null;
  recyclableWeightKg: number | null;
  nonRecyclableWeightKg: number | null;
  recyclingCenter: SavedRecyclingCenter | null;
  processingNotes: string;
  processingStatus: "PENDING" | "PROCESSED";
} | null;
type RecyclingCategory = { itemIndex: number; categoryId: string; categoryName: string; actualWeightKg: number | null; recycling: RecyclingRecord; processingStatus: "PENDING" | "PROCESSED" };
type RecyclingRequest = { id: string; requestNumber: string; status: string; processingStatus: "PENDING" | "PROCESSED"; categories: RecyclingCategory[] };
type WorkspaceData = { requests: RecyclingRequest[]; recyclingCenters: RecyclingCenter[] };
type CategoryForm = { recyclableWeightKg: string; nonRecyclableWeightKg: string; recyclingCenterId: string; recyclingCenterName: string; recyclingCenterAddress: string; processingNotes: string };

function initialForm(category: RecyclingCategory): CategoryForm {
  return {
    recyclableWeightKg: category.recycling?.recyclableWeightKg === null || category.recycling?.recyclableWeightKg === undefined ? "" : String(category.recycling.recyclableWeightKg),
    nonRecyclableWeightKg: category.recycling?.nonRecyclableWeightKg === null || category.recycling?.nonRecyclableWeightKg === undefined ? "" : String(category.recycling.nonRecyclableWeightKg),
    recyclingCenterId: category.recycling?.recyclingCenter?.id ?? "",
    recyclingCenterName: category.recycling?.recyclingCenter?.name ?? "",
    recyclingCenterAddress: category.recycling?.recyclingCenter?.address ?? "",
    processingNotes: category.recycling?.processingNotes ?? "",
  };
}

function displayWeight(weight: number | null) {
  return weight === null ? "Not recorded" : `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(weight)} kg`;
}

export function OperatorRecyclingWorkspace() {
  const [data, setData] = useState<WorkspaceData | null>(null);
  const [forms, setForms] = useState<Record<string, Record<number, CategoryForm>>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [busyRequestId, setBusyRequestId] = useState("");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const loadWorkspace = useCallback(async (signal?: AbortSignal) => {
    const response = await apiFetch("/api/operator/recycling", { signal });
    const payload = await response.json() as WorkspaceData & { message?: string };
    if (!response.ok) throw new Error(payload.message || "The recycling workspace could not be loaded.");
    return payload;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    void loadWorkspace(controller.signal).then((workspace) => {
      if (controller.signal.aborted) return;
      setData(workspace);
      setForms(Object.fromEntries(workspace.requests.map((request) => [request.id, Object.fromEntries(request.categories.map((category) => [category.itemIndex, initialForm(category)]))])));
      setError("");
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "The recycling workspace could not be loaded.");
    }).finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [loadWorkspace, reloadKey]);

  function updateCategory(requestId: string, itemIndex: number, update: Partial<CategoryForm>) {
    setForms((current) => ({
      ...current,
      [requestId]: {
        ...current[requestId],
        [itemIndex]: { ...current[requestId]?.[itemIndex], ...update },
      },
    }));
  }

  async function saveProcessing(event: FormEvent<HTMLFormElement>, item: RecyclingRequest) {
    event.preventDefault();
    const itemForms = forms[item.id] ?? {};
    const invalid = item.categories.find((category) => {
      const values = itemForms[category.itemIndex];
      const recyclable = Number(values?.recyclableWeightKg);
      const nonRecyclable = Number(values?.nonRecyclableWeightKg);
      return category.actualWeightKg === null || values?.recyclableWeightKg.trim() === "" || values?.nonRecyclableWeightKg.trim() === "" || !Number.isFinite(recyclable) || !Number.isFinite(nonRecyclable) || recyclable < 0 || nonRecyclable < 0 || Math.abs(recyclable + nonRecyclable - category.actualWeightKg) > 0.01;
    });
    if (invalid) {
      setError(`For ${invalid.categoryName}, recyclable and non-recyclable weights must total ${displayWeight(invalid.actualWeightKg)}.`);
      return;
    }

    setBusyRequestId(item.id);
    setError("");
    try {
      const response = await apiFetch(`/api/operator/recycling/${encodeURIComponent(item.id)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: item.categories.map((category) => ({ itemIndex: category.itemIndex, ...itemForms[category.itemIndex] })) }),
      });
      const payload = await response.json() as { message?: string };
      if (!response.ok) throw new Error(payload.message || "Recycling information could not be saved.");
      toast.success(payload.message || "Recycling details saved.");
      setReloadKey((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Recycling information could not be saved.");
    } finally {
      setBusyRequestId("");
    }
  }

  async function completeRequest(item: RecyclingRequest) {
    setBusyRequestId(item.id);
    setError("");
    try {
      const response = await apiFetch(`/api/operator/recycling/${encodeURIComponent(item.id)}/complete`, { method: "POST" });
      const payload = await response.json() as { message?: string };
      if (!response.ok) throw new Error(payload.message || "The request could not be completed.");
      toast.success(payload.message || "Request completed.");
      setReloadKey((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The request could not be completed.");
    } finally {
      setBusyRequestId("");
    }
  }

  return (
    <main className="dashboard-page operator-workflow-page operator-recycling-page">
      <div className="dashboard-shell operator-workflow-shell">
        <Link className="request-back-link" href="/operator/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Operator dashboard</Link>
        <header className="operator-workflow-heading"><div><span className="dashboard-eyebrow"><Leaf size={15} aria-hidden="true" /> OPERATOR WORKSPACE</span><h1>Waste sorting & recycling.</h1><p className="dashboard-description">Record how paid collections were sorted. Split every actual category weight into recyclable and non-recyclable material.</p></div><span className="recycling-status-legend"><span /> PENDING <span className="recycling-legend-processed" /> PROCESSED</span></header>
        {error && <div className="request-form-error" role="alert">{error}</div>}
        {isLoading ? <div className="requests-empty" role="status"><span className="request-spinner" />Loading paid collections…</div>
          : !data?.requests.length ? <section className="operator-recycling-empty"><span><Recycle size={22} aria-hidden="true" /></span><h2>No paid collections need sorting</h2><p>Once a Customer completes payment, their assigned request will appear here.</p></section>
            : <div className="operator-recycling-list">{data.requests.map((item) => {
              const isProcessed = item.categories.length > 0 && item.categories.every((category) => category.processingStatus === "PROCESSED");
              return <section className="operator-workflow-card operator-recycling-card" key={item.id}>
                <header className="operator-workflow-card-heading"><div><span>PAID COLLECTION · {item.status.toUpperCase()}</span><h2>{item.requestNumber}</h2></div><span className={`recycling-processing-badge ${isProcessed ? "processed" : "pending"}`}>{isProcessed ? "PROCESSED" : "PENDING"}</span></header>
                {isProcessed ? <div className="operator-recycling-processed-list">{item.categories.map((category) => <article key={category.itemIndex}><div><strong>{category.categoryName}</strong><span>Collected {displayWeight(category.actualWeightKg)}</span></div><div><span>Recyclable<strong>{displayWeight(category.recycling?.recyclableWeightKg ?? null)}</strong></span><span>Non-recyclable<strong>{displayWeight(category.recycling?.nonRecyclableWeightKg ?? null)}</strong></span></div>{category.recycling?.recyclingCenter && <small>Center: {category.recycling.recyclingCenter.name}{category.recycling.recyclingCenter.city ? ` · ${category.recycling.recyclingCenter.city}` : ""}{category.recycling.recyclingCenter.address ? ` · ${category.recycling.recyclingCenter.address}` : ""}</small>}{category.recycling?.processingNotes && <p>{category.recycling.processingNotes}</p>}</article>)}<div className="operator-workflow-form-footer"><p>All category weights balance and are marked PROCESSED.</p><button type="button" disabled={busyRequestId === item.id} onClick={() => completeRequest(item)}><CheckCircle2 size={15} aria-hidden="true" />{busyRequestId === item.id ? "Completing…" : "Mark request COMPLETED"}</button></div></div>
                  : <form className="operator-recycling-form" onSubmit={(event) => saveProcessing(event, item)}><p className="operator-workflow-help">For each category, recyclable + non-recyclable must equal the recorded actual collected weight. Recycling center is optional.</p>
                    {item.categories.map((category) => { const form = forms[item.id]?.[category.itemIndex] ?? initialForm(category); return <article className="operator-recycling-category" key={category.itemIndex}><header><div><strong>{category.categoryName}</strong><span>Actual collected: {displayWeight(category.actualWeightKg)}</span></div><span className="recycling-processing-badge pending">PENDING</span></header><div className="operator-recycling-fields"><label>Recyclable weight (kg)<input type="number" min="0" max={category.actualWeightKg ?? undefined} step="0.01" inputMode="decimal" required value={form.recyclableWeightKg} onChange={(event) => updateCategory(item.id, category.itemIndex, { recyclableWeightKg: event.target.value })} /></label><label>Non-recyclable weight (kg)<input type="number" min="0" max={category.actualWeightKg ?? undefined} step="0.01" inputMode="decimal" required value={form.nonRecyclableWeightKg} onChange={(event) => updateCategory(item.id, category.itemIndex, { nonRecyclableWeightKg: event.target.value })} /></label><label>Admin service area / center <span>Optional · choose an Admin area or type below</span><select value={form.recyclingCenterId} onChange={(event) => { const center = data.recyclingCenters.find((option) => option.id === event.target.value); updateCategory(item.id, category.itemIndex, { recyclingCenterId: event.target.value, recyclingCenterName: center?.name ?? "", recyclingCenterAddress: center?.address ?? center?.city ?? "" }); }}><option value="">No center selected</option>{data.recyclingCenters.map((center) => <option value={center.id} key={center.id}>{[center.name, center.city, center.address].filter(Boolean).join(" · ")}</option>)}</select></label><label>Center name <span>Optional</span><input type="text" maxLength={160} value={form.recyclingCenterName} onChange={(event) => updateCategory(item.id, category.itemIndex, { recyclingCenterId: "", recyclingCenterName: event.target.value })} placeholder="Enter a recycling center name" /></label><label>Center address <span>Optional</span><input type="text" maxLength={300} value={form.recyclingCenterAddress} onChange={(event) => updateCategory(item.id, category.itemIndex, { recyclingCenterId: "", recyclingCenterAddress: event.target.value })} placeholder="Enter a recycling center address" /></label><label className="operator-recycling-notes">Processing notes <span>Optional</span><textarea rows={2} maxLength={1000} value={form.processingNotes} onChange={(event) => updateCategory(item.id, category.itemIndex, { processingNotes: event.target.value })} placeholder="Sorting, recovery, or disposal notes…" /></label></div></article>; })}
                    <div className="operator-workflow-form-footer"><p>Saving marks every submitted category as PROCESSED. You can complete the request after saving.</p><button type="submit" disabled={busyRequestId === item.id}><ClipboardCheck size={15} aria-hidden="true" />{busyRequestId === item.id ? "Saving…" : "Save sorting details"}</button></div>
                  </form>}
              </section>;
            })}</div>}
        <div className="request-detail-footer"><Link href="/operator/requests"><ArrowLeft size={15} aria-hidden="true" /> My assigned requests</Link><span><Scale size={15} aria-hidden="true" /> Actual collection weights are locked to the collection record</span></div>
      </div>
    </main>
  );
}
