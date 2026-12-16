import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

const apiOrigin = process.env.NEXT_PUBLIC_API_URL
  ?.replace(/\/api\/?$/, "")
  .replace(/\/+$/, "");

const authBaseUrl =
  process.env.NEXT_PUBLIC_AUTH_URL ?? `${apiOrigin || "http://localhost:5000"}/api/auth`;

export const authClient = createAuthClient({
  baseURL: authBaseUrl,
  plugins: [
    inferAdditionalFields({
      user: {
        phoneNumber: { type: "string", required: false },
        role: { type: "string", required: false },
      },
    }),
  ],
});
