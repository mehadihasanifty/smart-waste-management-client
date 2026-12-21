const pickupRequestPath = "/dashboard/request-pickup";

/** Accept only the internal pickup form URL and a single category identifier. */
export function isSafePickupRequestPath(value: string | null): value is string {
  return value !== null && /^\/dashboard\/request-pickup(?:\?category=[A-Za-z0-9_-]{1,128})?$/.test(value);
}

/** Preserve the pickup destination only for this known internal post-auth route. */
export function getAuthCallbackUrl() {
  const requestedPath = new URLSearchParams(window.location.search).get("next");
  if (!isSafePickupRequestPath(requestedPath)) return "/auth/redirect";

  return `/auth/redirect?next=${encodeURIComponent(requestedPath)}`;
}
