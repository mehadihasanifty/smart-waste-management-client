import { ClipboardCheck, Leaf, Recycle } from "lucide-react";
import Link from "next/link";
import { dashboardPathForRole } from "@/lib/roles";
import type { PlatformRole } from "@/lib/roles";

const roleCopy: Record<PlatformRole, { eyebrow: string; heading: string; description: string }> = {
  customer: {
    eyebrow: "CUSTOMER WORKSPACE",
    heading: "Your collection hub",
    description: "Request a pickup and follow your waste collection journey from one place.",
  },
  operator: {
    eyebrow: "OPERATOR WORKSPACE",
    heading: "Your assigned collections",
    description: "Manage assigned pickup requests and keep each collection moving through its next step.",
  },
  admin: {
    eyebrow: "ADMIN WORKSPACE",
    heading: "Platform overview",
    description: "Manage platform operations, review requests, and keep collection services organized.",
  },
};

export function DashboardHome({ role }: { role: PlatformRole }) {
  const copy = roleCopy[role];

  return (
    <main className="dashboard-page">
      <div className="dashboard-shell">
        <span className="dashboard-eyebrow"><Leaf size={15} aria-hidden="true" /> {copy.eyebrow}</span>
        <h1>{copy.heading}</h1>
        <p className="dashboard-description">{copy.description}</p>

        <section className="dashboard-welcome-card" aria-label="Dashboard overview">
          <div className="dashboard-welcome-icon"><Recycle size={23} aria-hidden="true" /></div>
          <div>
            <span>GREENLOOP · SMART COLLECTIONS</span>
            <h2>Better collections start here.</h2>
            <p>This protected workspace is reserved for the collection tools assigned to your account.</p>
          </div>
          <ClipboardCheck className="dashboard-card-decoration" size={76} aria-hidden="true" />
        </section>

        {role === "admin" && <Link className="admin-requests-link" href="/admin/requests"><ClipboardCheck size={16} aria-hidden="true" /> Review collection and recycling records</Link>}

        <p className="dashboard-role-note">Signed in with {role} access · {dashboardPathForRole(role)}</p>
      </div>
    </main>
  );
}
