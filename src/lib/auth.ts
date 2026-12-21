import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

/**
 * Browser-side Better Auth client.
 * The auth server, MongoDB adapter, secret, and account hooks stay on Express.
 */
export const auth = createAuthClient({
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
