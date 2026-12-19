"use client";

import type { CollectionPagination } from "@/lib/use-collection-list";
import styles from "./collection-list-controls.module.css";

export function CollectionSort({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <select aria-label="Sort collection requests" value={value} onChange={(event) => onChange(event.target.value)}>
    <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
    <option value="updated">Recently updated</option><option value="number">Request number</option>
    <option value="customer">Customer name</option>
  </select>;
}

export function NameSort({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <select aria-label="Sort by name" value={value} onChange={(event) => onChange(event.target.value)}>
    <option value="asc">Name A–Z</option><option value="desc">Name Z–A</option>
  </select>;
}

export function CollectionPaginationControls({ pagination, onPage, onLimit }: {
  pagination: CollectionPagination; onPage: (page: number) => void; onLimit: (limit: number) => void;
}) {
  return <nav className={styles.pagination} aria-label="Collection request pages">
    <span>{pagination.total} results · Page {pagination.page} of {pagination.totalPages}</span>
    <label>Per page <select value={pagination.limit} onChange={(event) => onLimit(Number(event.target.value))}>
      <option value={12}>12</option><option value={24}>24</option><option value={48}>48</option>
    </select></label>
    <button type="button" disabled={pagination.page <= 1} onClick={() => onPage(pagination.page - 1)}>Previous</button>
    <button type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => onPage(pagination.page + 1)}>Next</button>
  </nav>;
}
