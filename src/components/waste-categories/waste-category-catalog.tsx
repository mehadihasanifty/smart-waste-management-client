"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, ArrowUpRight, Leaf, RefreshCw, Recycle, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiOrigin } from "@/lib/api-url";
import { dashboardPathForRole } from "@/lib/roles";

type WasteCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string | null;
  acceptedWaste: string[];
  pricePerKg: number | null;
  priceCurrency: string | null;
};

function isWasteCategory(value: unknown): value is WasteCategory {
  if (!value || typeof value !== "object") return false;
  const category = value as Partial<WasteCategory>;
  return typeof category.id === "string"
    && typeof category.slug === "string"
    && typeof category.name === "string"
    && typeof category.description === "string"
    && (typeof category.imageUrl === "string" || category.imageUrl === null)
    && Array.isArray(category.acceptedWaste)
    && category.acceptedWaste.every((item) => typeof item === "string")
    && (typeof category.pricePerKg === "number" || category.pricePerKg === null)
    && (typeof category.priceCurrency === "string" || category.priceCurrency === null);
}

function CategoryArtwork({ category }: { category: WasteCategory }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (!category.imageUrl || imageFailed) {
    return (
      <div className="waste-category-image-placeholder" role="img" aria-label={`${category.name} category image`}>
        <span><Recycle size={31} aria-hidden="true" /></span>
        <Leaf className="category-placeholder-leaf" size={25} aria-hidden="true" />
      </div>
    );
  }

  return (
    <Image
      className="waste-category-image"
      src={category.imageUrl}
      alt={category.name}
      fill
      unoptimized
      sizes="(max-width: 600px) calc(100vw - 42px), (max-width: 1000px) 45vw, 350px"
      onError={() => setImageFailed(true)}
    />
  );
}

function formatPrice(category: WasteCategory) {
  if (category.pricePerKg === null) return null;
  return `${category.priceCurrency ? `${category.priceCurrency} ` : ""}${category.pricePerKg} / kg`;
}

export function WasteCategoryCatalog() {
  const { data: session } = authClient.useSession();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<WasteCategory | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retry, setRetry] = useState(0);
  const role = session?.user ? (session.user as { role?: string }).role : undefined;
  function getPickupHref(categoryId: string) {
    const pickupPath = `/dashboard/request-pickup?category=${encodeURIComponent(categoryId)}`;
    if (!session?.user) return `/login?next=${encodeURIComponent(pickupPath)}`;
    return role?.toLowerCase() === "customer" || !role ? pickupPath : dashboardPathForRole(role);
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const response = await fetch(`${apiOrigin}/api/categories`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Unable to load categories.");

        const payload = await response.json() as { categories?: unknown };
        const activeCategories = Array.isArray(payload.categories)
          ? payload.categories.filter(isWasteCategory)
          : [];
        setCategories(activeCategories);
      } catch {
        if (!controller.signal.aborted) setHasError(true);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadCategories();
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    if (!selectedCategory) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedCategory(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedCategory]);

  return (
    <section className="waste-catalog-section" aria-labelledby="waste-catalog-title">
      <div className="waste-catalog-heading">
        <div>
          <span className="section-kicker">CURRENTLY ACCEPTED</span>
          <h2 id="waste-catalog-title">Find the right collection.</h2>
          <p>Category details are kept in sync with the active collection options managed on the platform.</p>
        </div>
        {!isLoading && !hasError && <span className="waste-catalog-count">{categories.length} active {categories.length === 1 ? "category" : "categories"}</span>}
      </div>

      {isLoading ? (
        <div className="waste-category-grid" role="status" aria-label="Loading active waste categories">
          {Array.from({ length: 3 }, (_, index) => <div className="waste-category-skeleton" key={index} />)}
        </div>
      ) : hasError ? (
        <div className="category-state category-error" role="alert">
          <p>We couldn’t load the waste categories right now.</p>
          <button type="button" onClick={() => { setIsLoading(true); setHasError(false); setRetry((value) => value + 1); }}>
            <RefreshCw size={15} aria-hidden="true" /> Try again
          </button>
        </div>
      ) : categories.length === 0 ? (
        <div className="category-state" role="status">
          <span className="category-state-icon"><Leaf size={20} aria-hidden="true" /></span>
          <p>No active collection categories are available right now.</p>
        </div>
      ) : (
        <div className="waste-category-grid waste-catalog-grid" aria-live="polite">
          {categories.map((category, index) => {
            const price = formatPrice(category);
            return (
              <article id={`category-${category.id}`} className="waste-category-card waste-catalog-card" key={category.id}>
                <div className="waste-category-media">
                  <CategoryArtwork category={category} />
                  <span className="waste-category-count">{String(index + 1).padStart(2, "0")}</span>
                  {price && <span className="waste-category-price-badge">{price}</span>}
                </div>
                <div className="waste-category-content">
                  <span className="waste-category-eyebrow">COLLECTION CATEGORY</span>
                  <h3>{category.name}</h3>
                  <p>{category.description || "A description has not been added for this category yet."}</p>
                  <div className="waste-example-preview" aria-label="Accepted waste examples">
                    {category.acceptedWaste.length > 0
                      ? <>{category.acceptedWaste.slice(0, 3).map((example) => <span key={example}>{example}</span>)}{category.acceptedWaste.length > 3 && <span>+{category.acceptedWaste.length - 3}</span>}</>
                      : <span>Examples not listed</span>}
                  </div>
                  <div className="waste-category-actions">
                    <button className="waste-details-button" type="button" onClick={() => setSelectedCategory(category)}>
                      Category details <ArrowRight size={15} aria-hidden="true" />
                    </button>
                    <Link className="waste-request-link" href={getPickupHref(category.id)} aria-label={`Request pickup for ${category.name}`}>
                      Request Pickup <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedCategory && typeof document !== "undefined" && createPortal((
        <dialog className="waste-category-dialog" open aria-labelledby="waste-dialog-title" aria-modal="true">
          <div className="waste-dialog-card">
            <button className="waste-dialog-close" type="button" onClick={() => setSelectedCategory(null)} aria-label="Close category details">
              <X size={19} aria-hidden="true" />
            </button>
            <div className="waste-dialog-image"><CategoryArtwork category={selectedCategory} /></div>
            <div className="waste-dialog-content">
              <span className="section-kicker">CATEGORY DETAILS</span>
              <h2 id="waste-dialog-title">{selectedCategory.name}</h2>
              <p>{selectedCategory.description || "A description has not been added for this category yet."}</p>
              <div className="waste-dialog-facts">
                <div>
                  <span>Accepted examples</span>
                  {selectedCategory.acceptedWaste.length > 0
                    ? <ul>{selectedCategory.acceptedWaste.map((example) => <li key={example}>{example}</li>)}</ul>
                    : <p>Examples have not been listed for this category yet.</p>}
                </div>
                <div>
                  <span>Collection price</span>
                  <p>{formatPrice(selectedCategory) ?? "Price not listed"}</p>
                </div>
              </div>
              <Link className="button-primary waste-dialog-request" href={getPickupHref(selectedCategory.id)}>
                Request Pickup <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </dialog>
      ), document.body)}
    </section>
  );
}
