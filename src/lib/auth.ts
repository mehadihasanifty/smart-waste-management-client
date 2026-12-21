import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { apiOrigin } from "@/lib/api-url";

/**
 * Browser-side Better Auth client.
 * The auth server, MongoDB adapter, secret, and account hooks stay on Express.
 */
const authBaseUrl = (
  process.env.NEXT_PUBLIC_AUTH_URL ?? `${apiOrigin}/api/auth`
).replace(/\/+$/, "");

export const auth = createAuthClient({
  baseURL: authBaseUrl,
  plugins: [
    inferAdditionalFields({
      user: {
        phoneNumber: { type: "string", required: false },
        role: { type: "string", required: false, defaultValue: "customer" },
      },
    }),
  ],
});

export const authClient = auth;
