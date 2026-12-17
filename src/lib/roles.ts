export type PlatformRole = "admin" | "operator" | "customer";

export function normalizeRole(role?: string | null): PlatformRole {
  if (role?.toLowerCase() === "admin") return "admin";
  if (role?.toLowerCase() === "operator") return "operator";
  return "customer";
}

export function dashboardPathForRole(role?: string | null): string {
  switch (normalizeRole(role)) {
    case "admin":
      return "/admin/dashboard";
    case "operator":
      return "/operator/dashboard";
    default:
      return "/dashboard";
  }
}
