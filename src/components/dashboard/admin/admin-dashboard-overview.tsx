"use client";

import { useEffect, useState, type ElementType, type ReactNode } from "react";
import Link from "next/link";
import {
  Activity, ArrowRight, CheckCircle2, ClipboardList, Clock3, DollarSign,
  Leaf, RefreshCw, Scale, Users, UserRoundCog, CalendarDays, MapPinned,
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { apiFetch } from "@/lib/api-client";
import { CollectionAnalyticsReports, type CollectionAnalytics } from "./collection-analytics";

type ChartRow = { key: string; month: string; requests?: number; revenue?: number };
type DistributionRow = { name: string; value: number };
type AdminOverviewData = {
  analytics?: CollectionAnalytics;
  stats: {
    totalCustomers: number;
    totalOperators: number;
    totalCollectionRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollectedKg: number;
    totalRecycledWasteKg: number;
    totalRevenue: number;
    currency: string | null;
  };
  charts: {
    monthlyCollectionRequests: ChartRow[];
    monthlyRevenue: ChartRow[];
    wasteCategoryDistribution: DistributionRow[];
    recyclingDistribution: DistributionRow[];
    requestStatusDistribution: DistributionRow[];
  };
};

const chartColors = ["#4e825c", "#85aa75", "#c4d89e", "#d4af66", "#7fa6a0", "#a6a7c2", "#d68a68", "#7890a7"];
const statusColors: Record<string, string> = {
  REQUESTED: "#d2a648", APPROVED: "#8ca77b", SCHEDULED: "#6a94a4", COLLECTED: "#6d83a8",
  AWAITING_PAYMENT: "#ba8b56", COMPLETED: "#52815c", CANCELLED: "#bb7770",
};

function formatNumber(value: number, digits = 0) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: digits }).format(value);
}

function SummaryCard({ label, value, note, icon: Icon, tone, href }: { label: string; value: string; note: string; icon: ElementType; tone: string; href: string }) {
  return (
    <Link className="operator-stat-card admin-stat-card admin-stat-link" href={href} aria-label={`${label}: ${value}. ${note}`}>
      <span className={`operator-stat-icon ${tone}`}><Icon size={19} strokeWidth={1.8} aria-hidden="true" /></span>
      <p>{label}</p><strong>{value}</strong><small>{note}</small>
    </Link>
  );
}

function ChartPanel({ title, eyebrow, children, className = "" }: { title: string; eyebrow: string; children: ReactNode; className?: string }) {
  return <section className={`operator-chart-card ${className}`}><header><div><span>{eyebrow}</span><h2>{title}</h2></div><Activity size={18} aria-hidden="true" /></header>{children}</section>;
}

export function AdminDashboardOverview() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadOverview() {
      try {
        const response = await apiFetch("/api/admin/dashboard/overview", { signal: controller.signal });
        const payload = await response.json() as AdminOverviewData & { message?: string };
        if (!response.ok) throw new Error(payload.message || "Admin dashboard could not be loaded.");
        if (!controller.signal.aborted) { setData(payload); setError(""); }
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Admin dashboard could not be loaded.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void loadOverview();
    return () => controller.abort();
  }, [reloadKey]);

  const stats = data?.stats;
  const charts = data?.charts;
  const currency = stats?.currency || "BDT";
  const money = (value: number) => `${currency} ${formatNumber(value, 2)}`;

  return (
    <main className="dashboard-page operator-dashboard-page admin-dashboard-page">
      <div className="dashboard-shell operator-dashboard-shell admin-dashboard-shell">
        <header className="operator-dashboard-heading">
          <div>
            <span className="dashboard-eyebrow"><Leaf size={15} aria-hidden="true" /> ADMIN CONTROL ROOM</span>
            <h1>Platform overview.</h1>
            <p className="dashboard-description">A live snapshot of the people, collections, recycling and revenue moving your platform forward.</p>
          </div>
          <div className="operator-dashboard-actions">
            <Link className="operator-requests-link" href="/admin/requests">Review collection requests <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link className="operator-requests-link admin-category-shortcut" href="/admin/categories"><Leaf size={15} aria-hidden="true" /> Manage waste categories</Link>
            <Link className="operator-requests-link admin-operator-shortcut" href="/admin/operators"><UserRoundCog size={15} aria-hidden="true" /> Manage Operators</Link>
            <Link className="operator-requests-link admin-area-shortcut" href="/admin/areas"><MapPinned size={15} aria-hidden="true" /> Manage collection areas</Link>
          </div>
        </header>

        {error ? <div className="customer-dashboard-error" role="alert"><p>{error}</p><button type="button" onClick={() => { setIsLoading(true); setReloadKey((value) => value + 1); }}><RefreshCw size={15} aria-hidden="true" /> Try again</button></div> : <>
          <section className="admin-stat-grid" aria-label="Platform summary" aria-busy={isLoading}>
            <SummaryCard label="Total customers" value={isLoading ? "—" : formatNumber(stats?.totalCustomers ?? 0)} note="Registered customer accounts · view customers" icon={Users} tone="green" href="/admin/customers" />
            <SummaryCard label="Total operators" value={isLoading ? "—" : formatNumber(stats?.totalOperators ?? 0)} note="Collection team accounts · view operators" icon={UserRoundCog} tone="blue" href="/admin/operators" />
            <SummaryCard label="Collection requests" value={isLoading ? "—" : formatNumber(stats?.totalCollectionRequests ?? 0)} note="All requests on the platform · view requests" icon={ClipboardList} tone="violet" href="/admin/requests" />
            <SummaryCard label="Pending requests" value={isLoading ? "—" : formatNumber(stats?.pendingRequests ?? 0)} note="Awaiting approval or action · view pending" icon={Clock3} tone="amber" href="/admin/requests?status=requested" />
            <SummaryCard label="Scheduled pickups" value={isLoading ? "—" : formatNumber(stats?.scheduledPickups ?? 0)} note="Confirmed collection visits · view schedule" icon={CalendarDays} tone="blue" href="/admin/requests?status=scheduled" />
            <SummaryCard label="Completed requests" value={isLoading ? "—" : formatNumber(stats?.completedRequests ?? 0)} note="Collection and processing complete · view completed" icon={CheckCircle2} tone="mint" href="/admin/requests?status=completed" />
            <SummaryCard label="Waste collected" value={isLoading ? "—" : `${formatNumber(stats?.totalWasteCollectedKg ?? 0, 2)} kg`} note="Recorded actual collection weight · view requests" icon={Scale} tone="violet" href="/admin/requests" />
            <SummaryCard label="Waste recycled" value={isLoading ? "—" : `${formatNumber(stats?.totalRecycledWasteKg ?? 0, 2)} kg`} note="Recorded recyclable weight · view completed" icon={Leaf} tone="green" href="/admin/requests?status=completed" />
            <SummaryCard label="Total revenue" value={isLoading ? "—" : (data?.analytics?.revenueByCurrency.length ?? 0) > 1 ? "Multiple currencies" : money(stats?.totalRevenue ?? 0)} note="Paid collection records · view payments" icon={DollarSign} tone="amber" href="/admin/requests?paymentStatus=paid" />
          </section>

          <section className="operator-chart-grid admin-chart-grid" aria-label="Platform analytics" aria-busy={isLoading}>
            <ChartPanel title="Monthly collection requests" eyebrow="REQUEST VOLUME · 12 MONTHS">
              {isLoading ? <div className="operator-chart-loading">Loading request activity…</div> : <div className="operator-chart-frame"><ResponsiveContainer width="100%" height="100%"><BarChart data={charts?.monthlyCollectionRequests ?? []} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf1eb" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#89968b", fontSize: 10 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#89968b", fontSize: 10 }} /><Tooltip cursor={{ fill: "#f4f7f2" }} contentStyle={{ border: "1px solid #e4ebe1", borderRadius: 10, fontSize: 11 }} /><Bar dataKey="requests" name="Requests" fill="#5b8962" radius={[5, 5, 0, 0]} maxBarSize={28} /></BarChart></ResponsiveContainer></div>}
            </ChartPanel>

            <ChartPanel title="Monthly revenue" eyebrow={`PAID AMOUNTS · ${currency}`}>
              {isLoading ? <div className="operator-chart-loading">Loading payment activity…</div> : (data?.analytics?.revenueByCurrency.length ?? 0) > 1 ? <div className="operator-chart-empty">Multiple currencies are recorded. See the currency breakdown below.</div> : <div className="operator-chart-frame"><ResponsiveContainer width="100%" height="100%"><BarChart data={charts?.monthlyRevenue ?? []} margin={{ top: 12, right: 8, left: -8, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf1eb" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#89968b", fontSize: 10 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#89968b", fontSize: 9 }} /><Tooltip cursor={{ fill: "#f4f7f2" }} formatter={(value) => [money(Number(value)), "Revenue"]} contentStyle={{ border: "1px solid #e4ebe1", borderRadius: 10, fontSize: 11 }} /><Bar dataKey="revenue" name="Revenue" fill="#c49a4c" radius={[5, 5, 0, 0]} maxBarSize={28} /></BarChart></ResponsiveContainer></div>}
            </ChartPanel>

            <ChartPanel title="Waste category distribution" eyebrow="REQUESTED COLLECTION MIX">
              {isLoading ? <div className="operator-chart-loading">Loading category mix…</div> : charts?.wasteCategoryDistribution.length ? <div className="operator-pie-frame"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={charts.wasteCategoryDistribution} dataKey="value" nameKey="name" innerRadius={51} outerRadius={81} paddingAngle={3} stroke="none">{charts.wasteCategoryDistribution.map((entry, index) => <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip formatter={(value) => [formatNumber(Number(value)), "Request items"]} contentStyle={{ border: "1px solid #e4ebe1", borderRadius: 10, fontSize: 11 }} /><Legend iconType="circle" wrapperStyle={{ fontSize: 10 }} /></PieChart></ResponsiveContainer></div> : <div className="operator-chart-empty">Category distribution will appear when collection requests are submitted.</div>}
            </ChartPanel>

            <ChartPanel title="Recycled vs non-recycled" eyebrow="SORTING RECORDS · KG">
              {isLoading ? <div className="operator-chart-loading">Loading recycling totals…</div> : <div className="operator-pie-frame"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={charts?.recyclingDistribution ?? []} dataKey="value" nameKey="name" innerRadius={54} outerRadius={82} paddingAngle={4} stroke="none">{(charts?.recyclingDistribution ?? []).map((entry, index) => <Cell key={entry.name} fill={index === 0 ? "#54865b" : "#d3ad68"} />)}</Pie><Tooltip formatter={(value) => [`${formatNumber(Number(value), 2)} kg`, "Weight"]} contentStyle={{ border: "1px solid #e4ebe1", borderRadius: 10, fontSize: 11 }} /><Legend iconType="circle" wrapperStyle={{ fontSize: 10 }} /></PieChart></ResponsiveContainer></div>}
            </ChartPanel>

            <ChartPanel title="Request status distribution" eyebrow="CURRENT WORKFLOW" className="admin-chart-wide">
              {isLoading ? <div className="operator-chart-loading">Loading request statuses…</div> : charts?.requestStatusDistribution.length ? <div className="operator-chart-frame admin-status-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={charts.requestStatusDistribution} margin={{ top: 10, right: 10, left: -16, bottom: 14 }}><CartesianGrid vertical={false} stroke="#edf1eb" /><XAxis dataKey="name" axisLine={false} tickLine={false} interval={0} angle={-12} textAnchor="end" height={48} tick={{ fill: "#89968b", fontSize: 9 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#89968b", fontSize: 10 }} /><Tooltip cursor={{ fill: "#f4f7f2" }} contentStyle={{ border: "1px solid #e4ebe1", borderRadius: 10, fontSize: 11 }} /><Bar dataKey="value" name="Requests" radius={[5, 5, 0, 0]} maxBarSize={46}>{charts.requestStatusDistribution.map((entry) => <Cell key={entry.name} fill={statusColors[entry.name] ?? "#85aa75"} />)}</Bar></BarChart></ResponsiveContainer></div> : <div className="operator-chart-empty">Request status data will appear as requests are submitted.</div>}
            </ChartPanel>
          </section>
          {!isLoading && data?.analytics && <CollectionAnalyticsReports data={data.analytics} />}
        </>}
      </div>
    </main>
  );
}
