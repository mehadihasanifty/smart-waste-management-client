"use client";

import { useEffect, useState, type ElementType, type ReactNode } from "react";
import Link from "next/link";
import { Activity, ArrowRight, CalendarDays, CheckCircle2, ClipboardList, Leaf, RefreshCw, Scale, Truck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { apiFetch } from "@/lib/api-client";

type OperatorOverviewData = {
  stats: {
    totalAssignedRequests: number;
    newAssignedRequests: number;
    scheduledPickups: number;
    collectedRequests: number;
    completedRequests: number;
    totalCollectedWasteKg: number;
  };
  charts: {
    collectionStatistics: Array<{ key: string; month: string; assigned: number; collected: number; completed: number }>;
    wasteCategoryDistribution: Array<{ name: string; value: number }>;
    collectedWasteByMonth: Array<{ key: string; month: string; wasteKg: number }>;
  };
};

const chartColors = ["#4e825c", "#85aa75", "#c4d89e", "#d4af66", "#7fa6a0", "#a6a7c2", "#d68a68"];

function number(value: number, digits = 0) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: digits }).format(value);
}

function SummaryCard({ label, value, note, icon: Icon, tone, href }: { label: string; value: string; note: string; icon: ElementType; tone: string; href: string }) {
  return <Link className="operator-stat-card" href={href} aria-label={`${label}: ${value}. ${note}`}><span className={`operator-stat-icon ${tone}`}><Icon size={19} strokeWidth={1.8} aria-hidden="true" /></span><p>{label}</p><strong>{value}</strong><small>{note}</small></Link>;
}

function ChartPanel({ title, eyebrow, children, className = "" }: { title: string; eyebrow: string; children: ReactNode; className?: string }) {
  return <section className={`operator-chart-card ${className}`}><header><div><span>{eyebrow}</span><h2>{title}</h2></div><Activity size={18} aria-hidden="true" /></header>{children}</section>;
}

export function OperatorDashboardOverview() {
  const [data, setData] = useState<OperatorOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadOverview() {
      setIsLoading(true);
      try {
        const response = await apiFetch("/api/operator/dashboard/overview", { signal: controller.signal });
        const payload = await response.json() as OperatorOverviewData & { message?: string };
        if (!response.ok) throw new Error(payload.message || "Operator overview could not be loaded.");
        if (!controller.signal.aborted) { setData(payload); setError(""); }
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Operator overview could not be loaded.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void loadOverview();
    return () => controller.abort();
  }, [reloadKey]);

  const stats = data?.stats;
  const categories = data?.charts.wasteCategoryDistribution ?? [];

  return (
    <main className="dashboard-page operator-dashboard-page">
      <div className="dashboard-shell operator-dashboard-shell">
        <header className="operator-dashboard-heading">
          <div><span className="dashboard-eyebrow"><Leaf size={15} aria-hidden="true" /> OPERATOR WORKSPACE</span><h1>Your collection overview.</h1><p className="dashboard-description">A live view of requests assigned to your operator account and the waste collected by your team.</p></div>
          <div className="operator-dashboard-actions"><Link className="operator-requests-link" href="/operator/requests">My assigned requests <ArrowRight size={16} aria-hidden="true" /></Link><Link className="operator-requests-link operator-recycling-link" href="/operator/recycling"><Leaf size={15} aria-hidden="true" /> Waste sorting & recycling</Link></div>
        </header>

        {error ? <div className="customer-dashboard-error" role="alert"><p>{error}</p><button type="button" onClick={() => setReloadKey((value) => value + 1)}><RefreshCw size={15} aria-hidden="true" /> Try again</button></div> : <>
          <section className="operator-stat-grid" aria-label="Assigned collection summary" aria-busy={isLoading}>
            <SummaryCard label="Total assigned requests" value={isLoading ? "—" : number(stats?.totalAssignedRequests ?? 0)} note="Requests assigned to you" icon={ClipboardList} tone="green" href="/operator/requests" />
            <SummaryCard label="New assigned requests" value={isLoading ? "—" : number(stats?.newAssignedRequests ?? 0)} note="Awaiting your first update" icon={Truck} tone="amber" href="/operator/requests?status=APPROVED" />
            <SummaryCard label="Scheduled pickups" value={isLoading ? "—" : number(stats?.scheduledPickups ?? 0)} note="Pickups on the schedule" icon={CalendarDays} tone="blue" href="/operator/requests?status=SCHEDULED" />
            <SummaryCard label="Collected requests" value={isLoading ? "—" : number(stats?.collectedRequests ?? 0)} note="Waste collected, processing pending" icon={Scale} tone="violet" href="/operator/requests?status=COLLECTED" />
            <SummaryCard label="Completed requests" value={isLoading ? "—" : number(stats?.completedRequests ?? 0)} note="Collection work completed" icon={CheckCircle2} tone="mint" href="/operator/requests?status=COMPLETED" />
          </section>

          <section className="operator-weight-highlight" aria-label="Total collected waste weight"><span><Scale size={19} aria-hidden="true" /></span><div><small>TOTAL COLLECTED WASTE</small><strong>{isLoading ? "—" : `${number(stats?.totalCollectedWasteKg ?? 0, 2)} kg`}</strong></div><p>Actual weights recorded for your collected and completed requests.</p></section>

          <section className="operator-chart-grid" aria-label="Operator collection charts" aria-busy={isLoading}>
            <ChartPanel title="Collection statistics" eyebrow="LAST SIX MONTHS" className="operator-chart-wide">
              {isLoading ? <div className="operator-chart-loading">Preparing collection statistics…</div> : <div className="operator-chart-frame"><ResponsiveContainer width="100%" height="100%"><BarChart data={data?.charts.collectionStatistics ?? []} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf1eb" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#89968b", fontSize: 10 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#89968b", fontSize: 10 }} /><Tooltip cursor={{ fill: "#f4f7f2" }} contentStyle={{ border: "1px solid #e4ebe1", borderRadius: 10, fontSize: 11 }} /><Legend iconType="circle" wrapperStyle={{ fontSize: 10, paddingTop: 8 }} /><Bar dataKey="assigned" name="Assigned" fill="#a7b99c" radius={[4, 4, 0, 0]} maxBarSize={22} /><Bar dataKey="collected" name="Collected" fill="#d3ae63" radius={[4, 4, 0, 0]} maxBarSize={22} /><Bar dataKey="completed" name="Completed" fill="#4e825c" radius={[4, 4, 0, 0]} maxBarSize={22} /></BarChart></ResponsiveContainer></div>}
            </ChartPanel>

            <ChartPanel title="Waste category distribution" eyebrow="YOUR ASSIGNMENTS">
              {isLoading ? <div className="operator-chart-loading">Loading waste categories…</div> : categories.length ? <div className="operator-pie-frame"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categories} dataKey="value" nameKey="name" innerRadius={55} outerRadius={84} paddingAngle={3} stroke="none">{categories.map((entry, index) => <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip contentStyle={{ border: "1px solid #e4ebe1", borderRadius: 10, fontSize: 11 }} /><Legend iconType="circle" wrapperStyle={{ fontSize: 10 }} /></PieChart></ResponsiveContainer></div> : <div className="operator-chart-empty">No category records are available yet.</div>}
            </ChartPanel>

            <ChartPanel title="Collected waste weight" eyebrow="ACTUAL WEIGHT · KG" className="operator-chart-wide">
              {isLoading ? <div className="operator-chart-loading">Calculating collected weight…</div> : <div className="operator-chart-frame operator-weight-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data?.charts.collectedWasteByMonth ?? []} margin={{ top: 12, right: 12, left: -12, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf1eb" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#89968b", fontSize: 10 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#89968b", fontSize: 10 }} /><Tooltip cursor={{ fill: "#f4f7f2" }} formatter={(value) => [`${number(Number(value), 2)} kg`, "Collected weight"]} contentStyle={{ border: "1px solid #e4ebe1", borderRadius: 10, fontSize: 11 }} /><Bar dataKey="wasteKg" name="Collected weight" fill="#65936c" radius={[6, 6, 0, 0]} maxBarSize={34} /></BarChart></ResponsiveContainer></div>}
            </ChartPanel>
          </section>
        </>}
      </div>
    </main>
  );
}
