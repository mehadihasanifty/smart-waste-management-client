import { NextResponse, type NextRequest } from "next/server";
import { apiOrigin } from "@/lib/api-url";
import { dashboardPathForRole, normalizeRole } from "@/lib/roles";

const authBaseUrl = (
  process.env.NEXT_PUBLIC_AUTH_URL ?? `${apiOrigin}/api/auth`
).replace(/\/+$/, "");

function requiredRoleForPath(pathname: string) {
  if (pathname === "/admin/dashboard" || pathname.startsWith("/admin/dashboard/") || pathname === "/admin/requests" || pathname.startsWith("/admin/requests/")) return "admin";
  if (pathname === "/operator/dashboard" || pathname.startsWith("/operator/dashboard/")) return "operator";
  if (pathname === "/operator/requests" || pathname.startsWith("/operator/requests/")) return "operator";
  if (pathname === "/operator/recycling" || pathname.startsWith("/operator/recycling/")) return "operator";
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) return "customer";
  return null;
}

async function readSession(request: NextRequest) {
  const cookie = request.headers.get("cookie");
  if (!cookie) return null;

  const response = await fetch(`${authBaseUrl}/get-session`, {
    method: "GET",
    headers: { cookie, accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) return null;
  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("user" in data) || !data.user || typeof data.user !== "object") {
    return null;
  }

  const role = "role" in data.user && typeof data.user.role === "string" ? data.user.role : null;
  if (role && !["admin", "operator", "customer"].includes(role.toLowerCase())) return null;
  return { role: normalizeRole(role) };
}

function redirect(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  return NextResponse.redirect(url);
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAuthPage = pathname === "/login" || pathname === "/register" || pathname === "/auth/redirect";
  const requiredRole = requiredRoleForPath(pathname);
  const session = await readSession(request).catch(() => null);

  if (pathname === "/auth/redirect") {
    if (session) return redirect(request, dashboardPathForRole(session.role));
    return NextResponse.next();
  }

  if (isAuthPage) {
    if (session) return redirect(request, dashboardPathForRole(session.role));
    return NextResponse.next();
  }

  if (requiredRole) {
    if (!session) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.search = "?callbackURL=%2Fauth%2Fredirect";
      return NextResponse.redirect(loginUrl);
    }

    if (session.role !== requiredRole) {
      return redirect(request, dashboardPathForRole(session.role));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/auth/redirect",
    "/dashboard/:path*",
    "/operator/dashboard/:path*",
    "/operator/requests/:path*",
    "/operator/requests",
    "/operator/recycling/:path*",
    "/admin/dashboard/:path*",
    "/admin/requests/:path*",
  ],
};
