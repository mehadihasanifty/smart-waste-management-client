"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import {
  Activity, ChartNoAxesCombined, ChevronLeft, CircleUserRound,
  ClipboardList, CreditCard, Grid2X2, Leaf, MapPinned, Menu, Recycle,
  Truck, Users, X,
} from "lucide-react";
import type { PlatformRole } from "@/lib/roles";

const navigation = {
  customer: [
    ["Overview", "/dashboard", Grid2X2], ["Request pickup", "/dashboard/request-pickup", Truck],
    ["My requests", "/dashboard/requests", ClipboardList], ["Payments", "/dashboard/payments", CreditCard],
    ["Profile", "/dashboard/profile", CircleUserRound],
  ],
  operator: [
    ["Overview", "/operator/dashboard", Grid2X2], ["Assigned requests", "/operator/requests", ClipboardList],
    ["Sorting & recycling", "/operator/recycling", Recycle], ["Profile", "/operator/dashboard/profile", CircleUserRound],
  ],
  admin: [
    ["Overview", "/admin/dashboard", Grid2X2], ["Collection requests", "/admin/requests", ClipboardList],
    ["Waste categories", "/admin/categories", Recycle], ["Operators", "/admin/operators", Users],
    ["Service areas", "/admin/areas", MapPinned],
  ],
} as const;

const workspaceLabels: Record<PlatformRole, string> = {
  customer: "Customer workspace", operator: "Operator workspace", admin: "Admin workspace",
};

function DashboardSidebarLinks({ role, onNavigate }: { role: PlatformRole; onNavigate: () => void }) {
  const pathname = usePathname();
  return <>{navigation[role].map(([label, href, Icon]) => {
    const overviewPath = `/${role === "customer" ? "dashboard" : `${role}/dashboard`}`;
    const active = pathname === href || (href !== overviewPath && pathname.startsWith(`${href}/`));
    return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={active ? "active" : ""} onClick={onNavigate}><Icon size={17} aria-hidden="true" /><span>{label}</span>{active && <ChevronLeft className="dashboard-sidebar-active-mark" size={14} aria-hidden="true" />}</Link>;
  })}</>;
}

function DashboardSidebarLinksFallback({ role }: { role: PlatformRole }) {
  return <>{navigation[role].map(([label, href, Icon]) => <Link key={href} href={href}><Icon size={17} aria-hidden="true" /><span>{label}</span></Link>)}</>;
}

export function DashboardLayout({ role, children }: { role: PlatformRole; children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = navigation[role];

  return (
    <div className={`role-dashboard-layout role-${role}`}>
      {mobileOpen && <button className="dashboard-sidebar-backdrop" aria-label="Close dashboard navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`dashboard-sidebar ${mobileOpen ? "is-open" : ""}`} aria-label={`${workspaceLabels[role]} navigation`}>
        <div className="dashboard-sidebar-brand">
          <span className="dashboard-sidebar-logo"><Leaf size={20} aria-hidden="true" /></span>
          <span><strong>Wastoria</strong><small>{workspaceLabels[role]}</small></span>
          <button className="dashboard-sidebar-close" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={19} /></button>
        </div>
        <span className="dashboard-sidebar-label">WORKSPACE</span>
        <nav className="dashboard-sidebar-nav">
          <Suspense fallback={<DashboardSidebarLinksFallback role={role} />}>
            <DashboardSidebarLinks role={role} onNavigate={() => setMobileOpen(false)} />
          </Suspense>
        </nav>
        <div className="dashboard-sidebar-foot"><span><Activity size={15} aria-hidden="true" /> Platform is ready</span><small>Thoughtful collection. Cleaner communities.</small></div>
      </aside>
      <div className="dashboard-layout-content">
        <div className="dashboard-mobile-toolbar"><button onClick={() => setMobileOpen(true)} aria-label="Open dashboard navigation"><Menu size={20} /></button><span><Leaf size={16} aria-hidden="true" /> {workspaceLabels[role]}</span><Link href={links[0][1]} aria-label="Dashboard overview"><ChartNoAxesCombined size={18} /></Link></div>
        {children}
      </div>
    </div>
  );
}
