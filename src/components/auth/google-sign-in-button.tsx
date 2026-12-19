"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getAuthCallbackUrl } from "@/lib/auth-callback-url";

export function GoogleSignInButton() {
  const [isLoading, setIsLoading] = useState(false);

  async function handleGoogleSignIn() {
    setIsLoading(true);
    try {
      const result = await authClient.signIn.social({ provider: "google", callbackURL: getAuthCallbackUrl() });
      if (result.error) {
        toast.error(result.error.message || "Google sign-in could not be started.");
      }
    } catch {
      toast.error("Google sign-in is unavailable. Check the OAuth setup and try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <button className="google-auth-button" type="button" onClick={handleGoogleSignIn} disabled={isLoading}>
      {isLoading ? "Connecting to Google…" : "Continue with Google"}
    </button>
  );
}
