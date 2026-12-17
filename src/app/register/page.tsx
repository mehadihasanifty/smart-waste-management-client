"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LockKeyhole, Mail, Phone, UserRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthFrame } from "@/components/auth/auth-frame";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const registrationSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(80, "Name must be 80 characters or less."),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  phoneNumber: z.string().trim().regex(/^\+?[0-9][0-9\s()-]{6,18}$/, "Enter a valid phone number."),
  password: z.string().min(8, "Use at least 8 characters.").max(128, "Password must be 128 characters or less."),
});

type RegistrationValues = z.infer<typeof registrationSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { fullName: "", email: "", phoneNumber: "", password: "" },
  });

  async function onSubmit(values: RegistrationValues) {
    try {
      const result = await authClient.signUp.email({
        name: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        phoneNumber: values.phoneNumber.trim(),
        password: values.password,
        callbackURL: "/auth/redirect",
      });

      if (result.error) {
        const message = result.error.message?.toLowerCase() ?? "";
        toast.error(
          message.includes("already") || message.includes("unique")
            ? "An account with this email already exists. Try signing in instead."
            : result.error.message || "We couldn't create your account. Please try again.",
        );
        return;
      }

      toast.success("Your Greenloop account is ready.");
      router.replace("/auth/redirect");
      router.refresh();
    } catch {
      toast.error("We couldn't reach the authentication service. Please try again.");
    }
  }

  return (
    <AuthFrame
      kicker="START YOUR GREENLOOP"
      heading="Create your account"
      description="A few details, then you're ready to book your first collection."
    >
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="auth-field-grid">
          <div className="auth-field">
            <label htmlFor="fullName">Full name</label>
            <div className={`auth-input-wrap${errors.fullName ? " has-error" : ""}`}>
              <UserRound size={17} aria-hidden="true" />
              <input id="fullName" autoComplete="name" placeholder="Your name" aria-invalid={!!errors.fullName} aria-describedby={errors.fullName ? "fullName-error" : undefined} {...register("fullName")} />
            </div>
            {errors.fullName && <p className="auth-field-error" id="fullName-error">{errors.fullName.message}</p>}
          </div>

          <div className="auth-field">
            <label htmlFor="phoneNumber">Phone number</label>
            <div className={`auth-input-wrap${errors.phoneNumber ? " has-error" : ""}`}>
              <Phone size={17} aria-hidden="true" />
              <input id="phoneNumber" type="tel" autoComplete="tel" placeholder="+880 1XXX-XXXXXX" aria-invalid={!!errors.phoneNumber} aria-describedby={errors.phoneNumber ? "phoneNumber-error" : undefined} {...register("phoneNumber")} />
            </div>
            {errors.phoneNumber && <p className="auth-field-error" id="phoneNumber-error">{errors.phoneNumber.message}</p>}
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="email">Email address</label>
          <div className={`auth-input-wrap${errors.email ? " has-error" : ""}`}>
            <Mail size={17} aria-hidden="true" />
            <input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} {...register("email")} />
          </div>
          {errors.email && <p className="auth-field-error" id="email-error">{errors.email.message}</p>}
        </div>

        <div className="auth-field">
          <div className="auth-label-row"><label htmlFor="password">Password</label><span>8–128 characters</span></div>
          <div className={`auth-input-wrap auth-password-wrap${errors.password ? " has-error" : ""}`}>
            <LockKeyhole size={17} aria-hidden="true" />
            <input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Create a password" aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-error" : undefined} {...register("password")} />
            <button className="password-visibility" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errors.password && <p className="auth-field-error" id="password-error">{errors.password.message}</p>}
        </div>

        <button className="auth-submit-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating your account…" : "Create account"}
          {!isSubmitting && <span aria-hidden="true">↗</span>}
        </button>
        <p className="auth-terms-copy">By continuing, you agree to our <Link href="/terms-and-conditions">Terms</Link> and <Link href="/privacy-policy">Privacy Policy</Link>.</p>
      </form>

      <div className="auth-divider"><span /> <span>or continue with</span> <span /></div>
      <GoogleSignInButton />

      <p className="auth-switch-copy">Already part of Greenloop? <Link href="/login">Sign in</Link></p>
    </AuthFrame>
  );
}
