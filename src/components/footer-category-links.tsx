"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiOrigin } from "@/lib/api-url";

type CategoryLink = { id: string; name: string };

function isCategory(value: unknown): value is CategoryLink {
  if (!value || typeof value !== "object") return false;
  const category = value as Partial<CategoryLink>;
  return typeof category.id === "string" && typeof category.name === "string";
}

export default function FooterCategoryLinks() {
  const [categories, setCategories] = useState<CategoryLink[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const response = await fetch(`${apiOrigin}/api/categories`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;

        const payload = await response.json() as { categories?: unknown };
        if (Array.isArray(payload.categories)) {
          setCategories(payload.categories.filter(isCategory));
        }
      } catch {
        // The all-categories link remains available if the API is unreachable.
      }
    }

    void loadCategories();
    return () => controller.abort();
  }, []);

  return (
    <>
      {categories.map((category) => (
        <Link key={category.id} href={`/waste-categories#category-${encodeURIComponent(category.id)}`}>
          {category.name}
        </Link>
      ))}
      <Link href="/waste-categories">Browse all active categories</Link>
    </>
  );
}
