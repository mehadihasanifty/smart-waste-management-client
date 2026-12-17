import { apiOrigin } from "@/lib/api-url";

const authBaseUrl = (
  process.env.NEXT_PUBLIC_AUTH_URL ?? `${apiOrigin}/api/auth`
).replace(/\/+$/, "");

export async function getAccessToken(): Promise<string> {
  const response = await fetch(`${authBaseUrl}/token`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(response.status === 401 ? "Sign in to continue." : "Unable to get an API access token.");
  }

  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("token" in data) || typeof data.token !== "string") {
    throw new Error("The authentication service returned an invalid access token.");
  }

  return data.token;
}

export async function apiFetch(path: `/api/${string}`, init: RequestInit = {}): Promise<Response> {
  const token = await getAccessToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);

  return fetch(`${apiOrigin}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
}
