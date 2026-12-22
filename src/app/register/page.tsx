"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, ImagePlus, LoaderCircle, LockKeyhole, Mail, Phone, ShieldCheck, UserRound, Users } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthFrame } from "@/components/auth/auth-frame";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { authClient } from "@/lib/auth-client";
import { getAuthCallbackUrl } from "@/lib/auth-callback-url";
import { toast } from "sonner";
import { prepareProfileImage } from "@/lib/profile-image";

const registrationSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(80, "Name must be 80 characters or less."),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  phoneNumber: z.string().trim().regex(/^\+?[0-9][0-9\s()-]{6,18}$/, "Enter a valid phone number."),
  password: z.string().min(8, "Use at least 8 characters.").max(128, "Password must be 128 characters or less."),
  confirmPassword: z.string().min(1, "Confirm your password."),
}).refine((values) => values.password === values.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

type RegistrationValues = z.infer<typeof registrationSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"customer" | "operator">("customer");
  const [profileImage, setProfileImage] = useState("");
  const [isPreparingImage, setIsPreparingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { fullName: "", email: "", phoneNumber: "", password: "", confirmPassword: "" },
  });

  async function onSubmit(values: RegistrationValues) {
    try {
      const result = await authClient.signUp.email({
        name: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        phoneNumber: values.phoneNumber.trim(),
        password: values.password,
        role: selectedRole,
        image: profileImage || undefined,
        callbackURL: getAuthCallbackUrl(),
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

      toast.success("Your Wastoria account is ready.");
      router.replace(getAuthCallbackUrl());
      router.refresh();
    } catch {
      toast.error("The authentication server is unreachable. Start the backend with nodemon index.js, then try again.");
    }
  }

  return (
    <AuthFrame
      pageClassName="registration-auth-page"
      kicker="START YOUR WASTORIA"
      heading={selectedRole === "operator" ? "Create your Operator account" : "Create your Customer account"}
      description={selectedRole === "operator" ? "Create your Operator account to manage assigned waste collections." : "A few details, then you're ready to book your first collection."}
    >
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <fieldset className="registration-role-picker">
          <legend>Account type</legend>
          <div className="registration-role-options">
            <button className={`registration-role-card${selectedRole === "customer" ? " selected" : ""}`} type="button" aria-pressed={selectedRole === "customer"} onClick={() => setSelectedRole("customer")}>
              <span><Users size={19} aria-hidden="true" /></span><strong>Customer</strong><small>Request and track waste pickups</small>
            </button>
            <button className={`registration-role-card${selectedRole === "operator" ? " selected" : ""}`} type="button" aria-pressed={selectedRole === "operator"} onClick={() => setSelectedRole("operator")}>
              <span><ShieldCheck size={19} aria-hidden="true" /></span><strong>Operator</strong><small>Manage assigned waste pickups</small>
            </button>
          </div>
          <p className="registration-admin-note">Choose the account type you want to create.</p>
        </fieldset>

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

        <div className="registration-avatar-picker">
          <input ref={imageInputRef} className="registration-avatar-input" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose an optional profile photo" onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            setIsPreparingImage(true);
            try { setProfileImage(await prepareProfileImage(file)); }
            catch (cause) { toast.error(cause instanceof Error ? cause.message : "This photo could not be prepared."); event.target.value = ""; }
            finally { setIsPreparingImage(false); }
          }} />
          <button type="button" className="registration-avatar-dropzone" onClick={() => imageInputRef.current?.click()} disabled={isPreparingImage}>
            {profileImage ? <Image src={profileImage} alt="Profile photo preview" width={48} height={48} unoptimized /> : <span className="registration-avatar-placeholder"><ImagePlus size={20} aria-hidden="true" /></span>}
            <span className="registration-avatar-copy"><strong>{isPreparingImage ? "Preparing photo…" : profileImage ? "Change profile photo" : "Add a profile photo"}</strong><small>Optional · JPEG, PNG, or WebP · up to 5 MB</small></span>
            <span className="registration-avatar-action">{profileImage ? "Change" : "Upload"}</span>
          </button>
          {profileImage && <button type="button" className="registration-avatar-remove" onClick={() => { setProfileImage(""); if (imageInputRef.current) imageInputRef.current.value = ""; }}>Remove photo</button>}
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

        <div className="auth-field">
          <label htmlFor="confirmPassword">Confirm password</label>
          <div className={`auth-input-wrap auth-password-wrap${errors.confirmPassword ? " has-error" : ""}`}>
            <LockKeyhole size={17} aria-hidden="true" />
            <input id="confirmPassword" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" placeholder="Re-enter your password" aria-invalid={!!errors.confirmPassword} aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined} {...register("confirmPassword")} />
            <button className="password-visibility" type="button" onClick={() => setShowConfirmPassword((visible) => !visible)} aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}>
              {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errors.confirmPassword && <p className="auth-field-error" id="confirmPassword-error">{errors.confirmPassword.message}</p>}
        </div>

        <button className="auth-submit-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? `Creating your ${selectedRole} account…` : `Create ${selectedRole} account`}
          {isSubmitting ? <LoaderCircle className="loading-indicator" size={18} aria-hidden="true" /> : <span aria-hidden="true">↗</span>}
        </button>
        <p className="auth-terms-copy">By continuing, you agree to our <Link href="/terms-and-conditions">Terms</Link> and <Link href="/privacy-policy">Privacy Policy</Link>.</p>
      </form>

      <div className="auth-divider"><span /> <span>or continue with</span> <span /></div>
      <GoogleSignInButton />

      <p className="auth-switch-copy">Already part of Wastoria? <Link href="/login" onClick={(event) => {
        const next = new URLSearchParams(getAuthCallbackUrl().split("?")[1] || "").get("next");
        if (next) {
          event.preventDefault();
          router.push(`/login?next=${encodeURIComponent(next)}`);
        }
      }}>Sign in</Link></p>
    </AuthFrame>
  );
}
