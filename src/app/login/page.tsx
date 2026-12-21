"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthFrame } from "@/components/auth/auth-frame";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { authClient } from "@/lib/auth-client";
import { getAuthCallbackUrl } from "@/lib/auth-callback-url";
import { toast } from "sonner";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
  password: z.string().min(1, "Enter your password."),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    try {
      const result = await authClient.signIn.email({
        email: values.email.trim().toLowerCase(),
        password: values.password,
        callbackURL: getAuthCallbackUrl(),
      });

      if (result.error) {
        toast.error(result.error.message || "That email and password combination wasn't recognized.");
        return;
      }

      toast.success("You're signed in. Welcome back.");
      window.location.replace(getAuthCallbackUrl());
    } catch {
      toast.error("We couldn't reach the authentication service. Please try again.");
    }
  }

  return (
    <AuthFrame
      kicker="WELCOME BACK"
      heading="Sign in to Wastoria"
      description="Pick up where you left off and keep your collection moving."
    >
      <form className="auth-form auth-login-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="auth-field">
          <label htmlFor="email">Email address</label>
          <div className={`auth-input-wrap${errors.email ? " has-error" : ""}`}>
            <Mail size={17} aria-hidden="true" />
            <input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} {...register("email")} />
          </div>
          {errors.email && <p className="auth-field-error" id="email-error">{errors.email.message}</p>}
        </div>

        <div className="auth-field">
          <div className="auth-label-row"><label htmlFor="password">Password</label></div>
          <div className={`auth-input-wrap auth-password-wrap${errors.password ? " has-error" : ""}`}>
            <LockKeyhole size={17} aria-hidden="true" />
            <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Your password" aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-error" : undefined} {...register("password")} />
            <button className="password-visibility" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errors.password && <p className="auth-field-error" id="password-error">{errors.password.message}</p>}
        </div>

        <div className="auth-forgot-row"><span>Keep your account secure.</span><button type="button" onClick={() => toast.message("Password recovery will be available after email delivery is configured.")}>Forgot password?</button></div>
        <button className="auth-submit-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Signing you in…" : "Sign in"}
          {isSubmitting ? <LoaderCircle className="loading-indicator" size={18} aria-hidden="true" /> : <span aria-hidden="true">↗</span>}
        </button>
      </form>

      <div className="auth-divider"><span /> <span>or continue with</span> <span /></div>
      <GoogleSignInButton />

      <p className="auth-switch-copy">New to Wastoria? <Link href="/register" onClick={(event) => {
        const next = new URLSearchParams(getAuthCallbackUrl().split("?")[1] || "").get("next");
        if (next) {
          event.preventDefault();
          router.push(`/register?next=${encodeURIComponent(next)}`);
        }
      }}>Create an account</Link></p>
    </AuthFrame>
  );
}
