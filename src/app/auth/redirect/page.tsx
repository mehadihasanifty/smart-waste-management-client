"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/roles";

export default function AuthRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const role = (session.user as typeof session.user & { role?: string }).role;
    router.replace(dashboardPathForRole(role));
    router.refresh();
  }, [isPending, router, session]);

  return <main className="auth-page"><div className="auth-redirect-status" role="status"><span className="request-spinner" />Opening your dashboard…</div></main>;
}
