import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { apiOrigin } from "@/lib/api-url";

const authBaseUrl =
  process.env.NEXT_PUBLIC_AUTH_URL ?? `${apiOrigin}/api/auth`;

export const authClient = createAuthClient({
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
