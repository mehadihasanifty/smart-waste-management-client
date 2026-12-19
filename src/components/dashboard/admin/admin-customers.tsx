"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Search, Users } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { DataTable } from "@/components/dashboard/data-table";

type Customer = {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  image: string | null;
  isActive: boolean;
  createdAt: string | null;
};
type Pagination = { page: number; limit: number; total: number; totalPages: number };

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "CU";
}

function dateLabel(value: string | null) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not recorded" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: "12" });
      if (query.trim()) params.set("q", query.trim());
      void apiFetch(`/api/admin/customers?${params}`, { signal: controller.signal })
        .then(async (response) => {
          const payload = await response.json() as { customers?: Customer[]; pagination?: Pagination; message?: string };
          if (!response.ok || !payload.pagination) throw new Error(payload.message || "Customer accounts could not be loaded.");
          if (!controller.signal.aborted) {
            setCustomers(payload.customers ?? []);
            setPagination(payload.pagination);
            setError("");
          }
        })
        .catch((cause: unknown) => {
          if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Customer accounts could not be loaded.");
        })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 220);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [page, query, reload]);

  return (
    <main className="dashboard-page operator-workflow-page admin-customers-page">
      <div className="dashboard-shell">
        <Link className="request-back-link" href="/admin/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Admin dashboard</Link>
        <header className="operator-workflow-heading">
          <div><span className="dashboard-eyebrow"><Users size={15} aria-hidden="true" /> ADMIN WORKSPACE · ACCOUNTS</span><h1>Customers.</h1><p className="dashboard-description">View registered Customer account profiles and contact information.</p></div>
        </header>

        <section className="admin-customers-toolbar" aria-label="Search customers">
          <label><Search size={16} aria-hidden="true" /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search by name, email or phone" aria-label="Search Customers" /></label>
        </section>
        {error && <div className="request-form-error" role="alert"><p>{error}</p><button type="button" onClick={() => setReload((value) => value + 1)}>Try again</button></div>}
        <p className="admin-customers-summary">{pagination.total.toLocaleString()} registered customer accounts</p>
        {loading ? <div className="requests-empty" role="status"><span className="request-spinner" />Loading Customer profiles…</div> : <DataTable label="Customer accounts" emptyMessage={query ? "No customers match this search." : "No Customer accounts have been registered yet."} rows={customers} columns={[
          { key: "profile", label: "Customer", render: (customer) => <div className="admin-customer-identity">{customer.image ? <Image src={customer.image} alt="" width={38} height={38} unoptimized /> : <span className="admin-customer-avatar-fallback">{initials(customer.name)}</span>}<strong>{customer.name}</strong></div> },
          { key: "email", label: "Email address", render: (customer) => customer.email || "Not provided" },
          { key: "phone", label: "Phone number", render: (customer) => customer.phoneNumber || "Not provided" },
          { key: "status", label: "Account status", render: (customer) => <span className={`admin-customer-status ${customer.isActive ? "active" : "inactive"}`}>{customer.isActive ? "Active" : "Inactive"}</span> },
          { key: "registered", label: "Registered", render: (customer) => dateLabel(customer.createdAt) },
        ]} />}
        {!loading && !error && pagination.totalPages > 1 && <nav className="admin-customers-pagination" aria-label="Customer account pages"><span>Page {pagination.page} of {pagination.totalPages}</span><button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button><button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage((current) => current + 1)}>Next</button></nav>}
      </div>
    </main>
  );
}
