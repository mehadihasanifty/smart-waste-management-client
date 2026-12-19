"use client";

import { useState } from "react";

export function useLocalList<T>(records: T[], label: (record: T) => string) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const [sort, setSort] = useState("asc");
  const sorted = [...records].sort((a, b) => (sort === "asc" ? 1 : -1) * label(a).localeCompare(label(b), undefined, { sensitivity: "base", numeric: true }));
  const totalPages = Math.max(1, Math.ceil(sorted.length / limit));
  const currentPage = Math.min(page, totalPages);
  return {
    items: sorted.slice((currentPage - 1) * limit, currentPage * limit),
    pagination: { page: currentPage, limit, total: sorted.length, totalPages },
    sort,
    changeSort: (value: string) => { setSort(value); setPage(1); },
    changePage: setPage,
    changeLimit: (value: number) => { setLimit(value); setPage(1); },
    resetPage: () => setPage(1),
  };
}
