"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Leaf, RefreshCw, Recycle } from "lucide-react";
import { apiOrigin } from "@/lib/api-url";

type WasteCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string | null;
};

function isWasteCategory(value: unknown): value is WasteCategory {
  if (!value || typeof value !== "object") return false;
  const category = value as Partial<WasteCategory>;
  return typeof category.id === "string"
    && typeof category.slug === "string"
    && typeof category.name === "string"
    && typeof category.description === "string"
    && (typeof category.imageUrl === "string" || category.imageUrl === null);
}

function CategoryImage({ category }: { category: WasteCategory }) {
  const [hasError, setHasError] = useState(false);

  if (!category.imageUrl || hasError) {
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
      sizes="(max-width: 600px) calc(100vw - 42px), (max-width: 800px) 46vw, (max-width: 1100px) 30vw, 360px"
      onError={() => setHasError(true)}
    />
  );
}

export function WasteCategorySection({ variant = "home" }: { variant?: "home" | "services" } = {}) {
  const isServicesPage = variant === "services";
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryNumber, setRetryNumber] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const response = await fetch(`${apiOrigin}/api/categories`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) throw new Error("The category service is unavailable.");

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
  }, [retryNumber]);

  return (
    <section
      className={`category-section dynamic-category-section${isServicesPage ? " services-category-section" : ""}`}
      id={isServicesPage ? "services-categories" : "categories"}
      aria-labelledby="category-section-title"
    >
      <div className="category-heading">
        <div>
          <span className="section-kicker">{isServicesPage ? "Available collection services" : "Know before it goes"}</span>
          <h2 id="category-section-title">
            {isServicesPage ? <>Choose what needs<br />a better next step.</> : <>Give good materials<br />another round.</>}
          </h2>
          <p className="category-intro">
            {isServicesPage
              ? "These options come directly from active waste categories managed on the platform."
              : "Browse the materials our team can collect and recycle."}
          </p>
        </div>
        {!isServicesPage && (
          <Link className="category-all-link" href="/login">
            Request Pickup <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>

      {isLoading ? (
        <div className="waste-category-grid" role="status" aria-label="Loading active waste categories">
          {Array.from({ length: 3 }, (_, index) => <div className="waste-category-skeleton" key={index} />)}
        </div>
      ) : hasError ? (
        <div className="category-state category-error" role="alert">
          <p>We couldn’t load the collection categories right now.</p>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              setHasError(false);
              setRetryNumber((current) => current + 1);
            }}
          >
            <RefreshCw size={15} aria-hidden="true" /> Try again
          </button>
        </div>
      ) : categories.length === 0 ? (
        <div className="category-state" role="status">
          <span className="category-state-icon"><Leaf size={20} aria-hidden="true" /></span>
          <p>No active waste categories are available right now. Please check back soon.</p>
        </div>
      ) : (
        <div className="waste-category-grid" aria-live="polite">
          {categories.map((category, index) => (
            <article className="waste-category-card" key={category.id}>
              <div className="waste-category-media">
                <CategoryImage category={category} />
                <span className="waste-category-count">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="waste-category-content">
                <span className="waste-category-eyebrow">COLLECTION CATEGORY</span>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
                <Link className="waste-category-more" href="/#services">
                  Learn More <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
