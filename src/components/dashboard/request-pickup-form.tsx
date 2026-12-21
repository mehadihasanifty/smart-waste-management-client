"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  ImagePlus,
  MapPin,
  PackageCheck,
  Recycle,
  RefreshCw,
  Scale,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { apiOrigin } from "@/lib/api-url";

type WasteCategory = {
  id: string;
  name: string;
  description: string;
  imageUrl: string | null;
  pricePerKg: number | null;
  priceCurrency: string | null;
};

type ServiceArea = { id: string; name: string; city: string };
type DraftItem = { categoryId: string; estimatedWeightKg: string; description: string; image: File | null; previewUrl: string | null };
type SubmittedRequest = { requestNumber: string; status: string; paymentStatus: string; estimatedTotalFee: number | null; currency: string | null };

const steps = ["Categories", "Quantities", "Pickup details", "Review", "Submit"];
const timeSlots = [
  { value: "morning", label: "Morning · 08:00–11:00" },
  { value: "midday", label: "Midday · 11:00–14:00" },
  { value: "afternoon", label: "Afternoon · 14:00–17:00" },
  { value: "evening", label: "Evening · 17:00–20:00" },
];

function isCategory(value: unknown): value is WasteCategory {
  if (!value || typeof value !== "object") return false;
  const category = value as Partial<WasteCategory>;
  return typeof category.id === "string"
    && typeof category.name === "string"
    && typeof category.description === "string"
    && (typeof category.imageUrl === "string" || category.imageUrl === null)
    && (typeof category.pricePerKg === "number" || category.pricePerKg === null)
    && (typeof category.priceCurrency === "string" || category.priceCurrency === null);
}

function isServiceArea(value: unknown): value is ServiceArea {
  if (!value || typeof value !== "object") return false;
  const area = value as Partial<ServiceArea>;
  return typeof area.id === "string" && typeof area.name === "string" && typeof area.city === "string";
}

function formatAmount(amount: number, currency: string | null) {
  const formatted = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(amount);
  return `${currency ? `${currency} ` : ""}${formatted}`;
}

export function RequestPickupForm() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [items, setItems] = useState<DraftItem[]>([]);
  const [pickupAddress, setPickupAddress] = useState("");
  const [serviceAreaId, setServiceAreaId] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState("");
  const [instructions, setInstructions] = useState("");
  const [step, setStep] = useState(1);
  const [today, setToday] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshingPrices, setIsRefreshingPrices] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<SubmittedRequest | null>(null);
  const previewUrls = useRef(new Set<string>());

  const selectedItems = useMemo(
    () => items
      .map((item) => ({ ...item, category: categories.find((category) => category.id === item.categoryId) }))
      .filter((item): item is DraftItem & { category: WasteCategory } => Boolean(item.category)),
    [categories, items],
  );
  const selectedArea = areas.find((area) => area.id === serviceAreaId);
  const feeGroups = useMemo(() => {
    const totals = new Map<string, { currency: string | null; amount: number }>();
    for (const item of selectedItems) {
      const weight = Number(item.estimatedWeightKg);
      const price = item.category?.pricePerKg;
      if (!Number.isFinite(weight) || weight <= 0 || price === null || price === undefined) continue;
      const currency = item.category.priceCurrency;
      const key = currency ?? "";
      const current = totals.get(key)?.amount ?? 0;
      totals.set(key, { currency, amount: Math.round((current + weight * price) * 100) / 100 });
    }
    return [...totals.values()];
  }, [selectedItems]);

  useEffect(() => {
    const now = new Date();
    setToday(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`);
    const controller = new AbortController();

    async function loadFormData() {
      try {
        const [categoryResponse, areaResponse] = await Promise.all([
          fetch(`${apiOrigin}/api/categories`, { cache: "no-store", signal: controller.signal }),
          apiFetch("/api/customer/service-areas", { signal: controller.signal }),
        ]);
        if (!categoryResponse.ok || !areaResponse.ok) throw new Error("We couldn’t load categories or active service areas. Please try again.");
        const [categoryPayload, areaPayload] = await Promise.all([categoryResponse.json(), areaResponse.json()]) as [
          { categories?: unknown },
          { serviceAreas?: unknown },
        ];
        if (!controller.signal.aborted) {
          const loadedCategories = Array.isArray(categoryPayload.categories) ? categoryPayload.categories.filter(isCategory) : [];
          setCategories(loadedCategories);
          // Category detail links can start a pickup with that category selected.
          // Consume the query parameter so returning to this form later does not
          // silently re-add a category the customer has removed.
          const currentUrl = new URL(window.location.href);
          const requestedCategoryId = currentUrl.searchParams.get("category");
          const requestedCategory = loadedCategories.find((category) => category.id === requestedCategoryId);
          if (requestedCategory) {
            setItems([{ categoryId: requestedCategory.id, estimatedWeightKg: "", description: "", image: null, previewUrl: null }]);
          }
          if (requestedCategoryId) {
            currentUrl.searchParams.delete("category");
            window.history.replaceState(window.history.state, "", `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`);
          }
          setAreas(Array.isArray(areaPayload.serviceAreas) ? areaPayload.serviceAreas.filter(isServiceArea) : []);
        }
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "The request form could not be loaded.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadFormData();
    return () => {
      controller.abort();
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.current.clear();
    };
  }, []);

  function setField(categoryId: string, field: "estimatedWeightKg" | "description", value: string) {
    setItems((current) => current.map((item) => item.categoryId === categoryId ? { ...item, [field]: value } : item));
  }

  function toggleCategory(category: WasteCategory) {
    setError("");
    const existing = items.find((item) => item.categoryId === category.id);
    if (existing) {
      if (existing.previewUrl) {
        URL.revokeObjectURL(existing.previewUrl);
        previewUrls.current.delete(existing.previewUrl);
      }
      setItems((current) => current.filter((item) => item.categoryId !== category.id));
      return;
    }
    if (items.length >= 12) {
      setError("You can include up to 12 categories in one pickup request.");
      return;
    }
    setItems((current) => [...current, { categoryId: category.id, estimatedWeightKg: "", description: "", image: null, previewUrl: null }]);
  }

  function setCategoryImage(categoryId: string, file: File | null) {
    if (file && file.size > 20 * 1024 * 1024) {
      setError("Each image must be 20 MB or smaller.");
      return;
    }
    if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    setError("");
    const existing = items.find((item) => item.categoryId === categoryId);
    if (existing?.previewUrl) {
      URL.revokeObjectURL(existing.previewUrl);
      previewUrls.current.delete(existing.previewUrl);
    }
    const previewUrl = file ? URL.createObjectURL(file) : null;
    if (previewUrl) previewUrls.current.add(previewUrl);
    setItems((current) => current.map((item) => {
      if (item.categoryId !== categoryId) return item;
      return { ...item, image: file, previewUrl };
    }));
  }

  function validateCurrentStep() {
    if (step === 1 && items.length === 0) return "Select at least one active waste category.";
    if (step === 2) {
      const invalid = selectedItems.find((item) => {
        const weight = Number(item.estimatedWeightKg);
        return !Number.isFinite(weight) || weight <= 0 || weight > 10000;
      });
      if (invalid) return `Enter an estimated weight greater than 0 and no more than 10,000 kg for ${invalid.category?.name ?? "every category"}.`;
      if (selectedItems.some((item) => item.description.trim().length > 500)) return "A category description must be 500 characters or fewer.";
    }
    if (step === 3) {
      if (pickupAddress.trim().length < 8) return "Enter a pickup address with at least 8 characters.";
      if (pickupAddress.trim().length > 500) return "Pickup address must be 500 characters or fewer.";
      if (!areas.some((area) => area.id === serviceAreaId)) return "Choose an active service area.";
      if (!preferredDate || (today && preferredDate < today)) return "Choose a pickup date that is not in the past.";
      if (!preferredTimeSlot) return "Choose a preferred pickup time slot.";
      if (instructions.trim().length > 1000) return "Additional instructions must be 1,000 characters or fewer.";
    }
    if (step === 4 && selectedItems.some((item) => item.category?.pricePerKg === null || item.category?.pricePerKg === undefined)) {
      return "An active category has no current price. Remove it or ask an Admin to add its price.";
    }
    return "";
  }

  async function refreshPricesBeforeReview() {
    setIsRefreshingPrices(true);
    setError("");
    try {
      const response = await fetch(`${apiOrigin}/api/categories`, { cache: "no-store" });
      if (!response.ok) throw new Error("Current category pricing could not be refreshed.");
      const payload = await response.json() as { categories?: unknown };
      const latestCategories = Array.isArray(payload.categories) ? payload.categories.filter(isCategory) : [];
      const activeIds = new Set(latestCategories.map((category) => category.id));
      if (items.some((item) => !activeIds.has(item.categoryId))) {
        throw new Error("A selected category is no longer active. Return to Step 1 and update your selection.");
      }
      setCategories(latestCategories);
      setStep(4);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Current category pricing could not be refreshed.");
    } finally {
      setIsRefreshingPrices(false);
    }
  }

  async function advance() {
    const validationMessage = validateCurrentStep();
    if (validationMessage) {
      setError(validationMessage);
      return;
    }
    setError("");
    if (step === 3) {
      await refreshPricesBeforeReview();
      return;
    }
    setStep((current) => Math.min(5, current + 1));
  }

  async function submitRequest() {
    const validationMessage = validateCurrentStep();
    if (validationMessage) {
      setError(validationMessage);
      setStep((current) => current === 5 ? 4 : current);
      return;
    }

    setIsSubmitting(true);
    setError("");
    const body = new FormData();
    let imageIndex = 0;
    const requestItems = items.map((item) => {
      const selected = categories.find((category) => category.id === item.categoryId);
      const currentImageIndex = item.image ? imageIndex++ : null;
      if (item.image) body.append("categoryImages", item.image, item.image.name);
      return {
        categoryId: item.categoryId,
        estimatedWeightKg: Number(item.estimatedWeightKg),
        description: item.description.trim(),
        imageIndex: currentImageIndex,
        reviewedUnitPricePerKg: selected?.pricePerKg,
        reviewedCurrency: selected?.priceCurrency,
      };
    });
    body.append("payload", JSON.stringify({
      items: requestItems,
      pickup: {
        address: pickupAddress.trim(),
        serviceAreaId,
        preferredDate,
        preferredTimeSlot,
        instructions: instructions.trim(),
      },
    }));

    try {
      const response = await apiFetch("/api/customer/collection-requests", { method: "POST", body });
      const result = await response.json() as { message?: string; request?: SubmittedRequest };
      if (!response.ok || !result.request) throw new Error(result.message || "The pickup request could not be submitted.");
      setSubmitted(result.request);
      toast.success("Your pickup request has been submitted.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The pickup request could not be submitted.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function startAnotherRequest() {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrls.current.clear();
    setSubmitted(null);
    setItems([]);
    setPickupAddress("");
    setServiceAreaId("");
    setPreferredDate("");
    setPreferredTimeSlot("");
    setInstructions("");
    setError("");
    setStep(1);
  }

  if (submitted) {
    return (
      <main className="dashboard-page request-pickup-page">
        <section className="request-success-card" aria-labelledby="request-success-title">
          <span className="request-success-icon"><CheckCircle2 size={33} aria-hidden="true" /></span>
          <span className="dashboard-eyebrow">REQUEST SENT TO ADMIN</span>
          <h1 id="request-success-title">Your pickup request is in the loop.</h1>
          <p>The request is awaiting Admin review. It has not been approved or assigned to an Operator.</p>
          <div className="request-success-reference"><span>REQUEST NUMBER</span><strong>{submitted.requestNumber}</strong></div>
          <div className="request-success-status"><span>Status <strong>{submitted.status}</strong></span><span>Payment <strong>{submitted.paymentStatus}</strong></span></div>
          {submitted.estimatedTotalFee !== null && <p className="request-success-estimate">Estimated fee: {formatAmount(submitted.estimatedTotalFee, submitted.currency)}</p>}
          <div className="request-success-actions">
            <button className="button-primary request-success-link" type="button" onClick={startAnotherRequest}>Submit another request <ArrowRight size={16} aria-hidden="true" /></button>
            <Link className="request-success-dashboard-link" href="/dashboard">Back to customer dashboard</Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="dashboard-page request-pickup-page">
      <div className="request-pickup-shell">
        <header className="request-pickup-heading">
          <Link className="request-back-link" href="/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Dashboard</Link>
          <span className="dashboard-eyebrow"><Recycle size={15} aria-hidden="true" /> CUSTOMER PICKUP REQUEST</span>
          <h1>Request a waste collection.</h1>
          <p>Share what needs collecting, estimate the weight, and choose an active service area.</p>
        </header>

        <nav className="request-stepper" aria-label="Request form steps">
          {steps.map((label, index) => {
            const number = index + 1;
            const current = number === step;
            const complete = number < step;
            return (
              <button className={`request-stepper-step${current ? " current" : ""}${complete ? " complete" : ""}`} type="button" key={label} disabled={number > step} onClick={() => setStep(number)} aria-current={current ? "step" : undefined}>
                <span>{complete ? <Check size={14} aria-hidden="true" /> : number}</span><small>{label}</small>
              </button>
            );
          })}
        </nav>

        {error && <div className="request-form-error" role="alert">{error}</div>}

        {isLoading ? (
          <section className="request-form-panel request-form-loading" role="status"><RefreshCw size={19} aria-hidden="true" /> Loading active categories and service areas…</section>
        ) : (
          <section className="request-form-panel" aria-labelledby="request-step-title">
            {step === 1 && (
              <>
                <div className="request-form-panel-heading"><span>STEP 01 · COLLECTION MATERIALS</span><h2 id="request-step-title">What would you like collected?</h2><p>Select one or more active categories. Prices are fetched from the current Admin-managed category records.</p></div>
                {categories.length === 0 ? (
                  <div className="request-form-empty"><PackageCheck size={24} aria-hidden="true" /><p>There are no active waste categories available right now.</p></div>
                ) : (
                  <div className="request-category-grid">
                    {categories.map((category) => {
                      const selected = items.some((item) => item.categoryId === category.id);
                      const unavailable = category.pricePerKg === null;
                      return (
                        <label className={`request-category-option${selected ? " selected" : ""}${unavailable ? " unavailable" : ""}`} key={category.id}>
                          <input type="checkbox" checked={selected} disabled={!selected && items.length >= 12} onChange={() => toggleCategory(category)} />
                          <span className="request-category-check">{selected && <Check size={14} aria-hidden="true" />}</span>
                          <div className="request-category-image">
                            {category.imageUrl ? <Image src={category.imageUrl} alt="" fill unoptimized sizes="72px" /> : <Recycle size={23} aria-hidden="true" />}
                          </div>
                          <span className="request-category-name">{category.name}</span>
                          <span className="request-category-description">{category.description || "No description has been added yet."}</span>
                          <span className="request-category-price">{unavailable ? "Price not configured" : `${category.priceCurrency ? `${category.priceCurrency} ` : ""}${category.pricePerKg} / kg`}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
                <p className="request-selection-note">{items.length} {items.length === 1 ? "category" : "categories"} selected · Up to 12 per request</p>
              </>
            )}

            {step === 2 && (
              <>
                <div className="request-form-panel-heading"><span>STEP 02 · ESTIMATED QUANTITY</span><h2 id="request-step-title">Add details for each material.</h2><p>Estimated weight is for initial pricing and planning. The Operator records actual weight after collection.</p></div>
                <div className="request-item-editor-list">
                  {selectedItems.map((item) => (
                    <article className="request-item-editor" key={item.categoryId}>
                      <div className="request-item-editor-heading"><div><span className="request-item-icon"><Scale size={18} aria-hidden="true" /></span><div><h3>{item.category?.name}</h3><p>Current unit price: {item.category?.pricePerKg === null ? "Not configured" : `${item.category?.priceCurrency ? `${item.category.priceCurrency} ` : ""}${item.category?.pricePerKg} / kg`}</p></div></div>
                        <button type="button" className="request-remove-item" onClick={() => toggleCategory(item.category!)} aria-label={`Remove ${item.category?.name}`}><Trash2 size={16} aria-hidden="true" /></button>
                      </div>
                      <div className="request-item-fields">
                        <label>Estimated weight (kg)<input type="number" min="0.01" max="10000" step="0.01" inputMode="decimal" placeholder="e.g. 5" value={item.estimatedWeightKg} onChange={(event) => setField(item.categoryId, "estimatedWeightKg", event.target.value)} /></label>
                        <label className="request-item-description">Description <span>Optional</span><textarea maxLength={500} rows={3} placeholder="Describe the waste or packaging…" value={item.description} onChange={(event) => setField(item.categoryId, "description", event.target.value)} /></label>
                        <div className="request-image-field"><span>Waste image <small>Optional · JPEG, PNG, or WebP · up to 20 MB</small></span>
                          {item.previewUrl ? <div className="request-image-preview"><Image src={item.previewUrl} alt={`Waste image for ${item.category?.name}`} fill unoptimized sizes="110px" /><button type="button" onClick={() => setCategoryImage(item.categoryId, null)} aria-label="Remove image"><Trash2 size={15} /></button></div> : <label className="request-image-picker"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setCategoryImage(item.categoryId, event.target.files?.[0] ?? null)} /><ImagePlus size={19} aria-hidden="true" /><span>Add image</span><Upload size={14} aria-hidden="true" /></label>}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="request-form-panel-heading"><span>STEP 03 · PICKUP INFORMATION</span><h2 id="request-step-title">Where and when should we come?</h2><p>Choose a currently active service area. Its city or region is provided by the platform.</p></div>
                <div className="request-pickup-fields">
                  <label className="request-field-full">Pickup address<textarea rows={3} maxLength={500} placeholder="House, street, building, or other location details" value={pickupAddress} onChange={(event) => setPickupAddress(event.target.value)} /></label>
                  <label>Active service area<select value={serviceAreaId} onChange={(event) => setServiceAreaId(event.target.value)}><option value="">Choose an active area</option>{areas.map((area) => <option value={area.id} key={area.id}>{area.name}{area.city ? ` · ${area.city}` : ""}</option>)}</select></label>
                  <label>City or area<input value={selectedArea ? [selectedArea.city, selectedArea.name].filter(Boolean).join(" · ") : "Select an active service area first"} readOnly /></label>
                  {!areas.length && <div className="request-form-notice request-field-full"><MapPin size={17} aria-hidden="true" /><p>No active service areas are available. An Admin needs to add an active area before a pickup can be requested.</p></div>}
                  <label>Preferred pickup date<input type="date" min={today || undefined} value={preferredDate} onChange={(event) => setPreferredDate(event.target.value)} /></label>
                  <label>Preferred time slot<select value={preferredTimeSlot} onChange={(event) => setPreferredTimeSlot(event.target.value)}><option value="">Choose a time slot</option>{timeSlots.map((slot) => <option value={slot.value} key={slot.value}>{slot.label}</option>)}</select></label>
                  <label className="request-field-full">Additional instructions <span>Optional</span><textarea rows={3} maxLength={1000} placeholder="Gate code, access notes, or other helpful details" value={instructions} onChange={(event) => setInstructions(event.target.value)} /></label>
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <div className="request-form-panel-heading"><span>STEP 04 · REVIEW REQUEST</span><h2 id="request-step-title">Check the collection details.</h2><p>Unit prices and estimated fees are based on the active category pricing at review time.</p></div>
                <div className="request-review-card">
                  {selectedItems.map((item) => {
                    const weight = Number(item.estimatedWeightKg);
                    const unitPrice = item.category?.pricePerKg;
                    const fee = unitPrice === null || unitPrice === undefined ? null : Math.round(weight * unitPrice * 100) / 100;
                    return <div className="request-review-item" key={item.categoryId}><div><strong>{item.category?.name}</strong><span>{weight} kg estimated · {unitPrice === null || unitPrice === undefined ? "Unit price not configured" : `${item.category?.priceCurrency ? `${item.category.priceCurrency} ` : ""}${unitPrice} / kg`}</span>{item.description && <small>{item.description}</small>}{item.image && <small>Image attached: {item.image.name}</small>}</div><strong>{fee === null ? "Estimate unavailable" : formatAmount(fee, item.category?.priceCurrency ?? null)}</strong></div>;
                  })}
                  <div className="request-review-total"><span>Estimated collection fee</span><div>{feeGroups.length ? feeGroups.map((group) => <strong key={group.currency ?? "no-currency"}>{formatAmount(group.amount, group.currency)}</strong>) : <strong>Unavailable until category pricing is configured</strong>}</div></div>
                </div>
                <div className="request-review-pickup"><span><MapPin size={18} aria-hidden="true" /></span><div><strong>{pickupAddress}</strong><p>{selectedArea?.name}{selectedArea?.city ? ` · ${selectedArea.city}` : ""}</p><p>{preferredDate} · {timeSlots.find((slot) => slot.value === preferredTimeSlot)?.label}</p>{instructions && <small>{instructions}</small>}</div></div>
              </>
            )}

            {step === 5 && (
              <>
                <div className="request-form-panel-heading"><span>STEP 05 · SUBMIT REQUEST</span><h2 id="request-step-title">Send your request for review.</h2><p>Your request will be created as <strong>REQUESTED</strong> and <strong>UNPAID</strong>. An Admin must review it; you cannot approve it or assign an Operator.</p></div>
                <div className="request-submit-summary"><span><ClipboardCheck size={22} aria-hidden="true" /></span><div><strong>{items.length} {items.length === 1 ? "category" : "categories"} · {selectedArea?.name}</strong><p>{preferredDate} · {timeSlots.find((slot) => slot.value === preferredTimeSlot)?.label}</p><p>Estimated fee: {feeGroups.map((group) => formatAmount(group.amount, group.currency)).join(" + ")}</p></div></div>
                <div className="request-submit-notice"><Clock3 size={17} aria-hidden="true" /><p>Submitting saves the current category prices with your request. The Operator records actual waste weight after pickup.</p></div>
              </>
            )}

            <div className="request-form-footer">
              {step > 1 ? <button type="button" className="request-previous-button" onClick={() => { setError(""); setStep((current) => current - 1); }}><ArrowLeft size={16} aria-hidden="true" /> Back</button> : <span />}
              {step < 5
                ? <button type="button" className="request-next-button" disabled={isRefreshingPrices || (step === 1 && (!items.length || isLoading)) || (step === 3 && !areas.length)} onClick={advance}>{isRefreshingPrices ? "Refreshing prices…" : step === 4 ? "Continue to submit" : "Continue"}{isRefreshingPrices ? <RefreshCw size={16} className="request-spinning-icon" aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}</button>
                : <button type="button" className="request-next-button" disabled={isSubmitting} onClick={submitRequest}>{isSubmitting ? "Submitting…" : "Submit Request"}{isSubmitting ? <RefreshCw size={16} className="request-spinning-icon" aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}</button>}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
