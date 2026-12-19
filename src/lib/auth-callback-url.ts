const pickupRequestPath = "/dashboard/request-pickup";

/** Preserve the pickup destination only for this known internal post-auth route. */
export function getAuthCallbackUrl() {
  const requestedPath = new URLSearchParams(window.location.search).get("next");
  if (requestedPath !== pickupRequestPath) return "/auth/redirect";

  return `/auth/redirect?next=${encodeURIComponent(pickupRequestPath)}`;
}
