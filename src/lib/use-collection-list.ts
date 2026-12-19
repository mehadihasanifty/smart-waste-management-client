"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";

export type CollectionPagination = { page: number; limit: number; total: number; totalPages: number };
type Filters = { q: string; status: string; paymentStatus: string; sort: string };

export function useCollectionList<T>(endpoint: "/api/admin/requests" | "/api/operator/requests", initialFilters: Partial<Filters> = {}) {
  const [filters, setFilters] = useState<Filters>(() => ({ q: "", status: "all", paymentStatus: "all", sort: "newest", ...initialFilters }));
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const [revision, setRevision] = useState(0);
  const [records, setRecords] = useState<T[]>([]);
  const [pagination, setPagination] = useState<CollectionPagination>({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: String(limit), sort: filters.sort });
      if (filters.q.trim()) params.set("q", filters.q.trim());
      if (filters.status !== "all") params.set("status", filters.status);
      if (filters.paymentStatus !== "all") params.set("paymentStatus", filters.paymentStatus);
      void apiFetch(`${endpoint}?${params}`, { signal: controller.signal }).then(async (response) => {
        const payload = await response.json() as { requests?: T[]; pagination?: CollectionPagination; message?: string };
        if (!response.ok || !payload.pagination) throw new Error(payload.message || "Collection requests could not be loaded.");
        if (!controller.signal.aborted) {
          setRecords(payload.requests ?? []);
          setPagination(payload.pagination);
          setError("");
        }
      }).catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Collection requests could not be loaded.");
      }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [endpoint, filters, page, limit, revision]);

  function updateFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  }

  return {
    records, pagination, loading, error, filters, page, limit, updateFilter,
    changePage: setPage,
    changeLimit: (value: number) => { setLimit(value); setPage(1); },
    retry: () => setRevision((value) => value + 1),
  };
}
