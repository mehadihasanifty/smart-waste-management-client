/**
 * Browser authentication entry point.
 * Better Auth is configured by the Express server; the client must use the
 * shared React client so every browser request targets the deployed API.
 */
export { authClient as auth, authClient } from "@/lib/auth-client";
