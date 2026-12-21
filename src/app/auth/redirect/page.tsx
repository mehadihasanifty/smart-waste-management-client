"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/roles";
import { isSafePickupRequestPath } from "@/lib/auth-callback-url";

export default function AuthRedirectPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function openDashboard() {
      try {
        // Fetch a fresh session from the same-origin auth proxy. This avoids
        // redirecting to login from an initially empty client-side session.
        const { data, error: sessionError } = await authClient.getSession();
        if (!active) return;

        if (sessionError || !data?.user) {
          setError("Your sign-in could not be confirmed. Please try again.");
          return;
        }

        const role = (data.user as typeof data.user & { role?: string }).role;
        const requestedPath = new URLSearchParams(window.location.search).get("next");
        const destination = role?.toLowerCase() === "customer" && isSafePickupRequestPath(requestedPath)
          ? requestedPath
          : dashboardPathForRole(role);
        router.replace(destination);
      } catch {
        if (active) setError("We couldn't verify your session. Please try signing in again.");
      }
    }

    void openDashboard();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="auth-page">
      <div className="auth-redirect-status" role={error ? "alert" : "status"}>
        {error ? (
          <>
            <p>{error}</p>
            <button type="button" onClick={() => window.location.reload()}>Try again</button>
            <Link href="/login">Return to sign in</Link>
          </>
        ) : (
          <><span className="request-spinner" />Opening your dashboard…</>
        )}
      </div>
    </main>
  );
}
