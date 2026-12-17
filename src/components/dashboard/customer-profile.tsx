"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, Check, Mail, Phone, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export function CustomerProfile() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as { id: string; name: string; email: string; phoneNumber?: string } | undefined;
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setName(user?.name ?? "");
    setPhoneNumber(user?.phoneNumber ?? "");
  }, [user?.id, user?.name, user?.phoneNumber]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phoneNumber.trim();
    const digitCount = cleanPhone.replace(/\D/g, "").length;
    if (cleanName.length < 2 || cleanName.length > 100) {
      setError("Enter a name between 2 and 100 characters.");
      return;
    }
    if (!/^[+()\d\s.-]{7,24}$/.test(cleanPhone) || digitCount < 7) {
      setError("Enter a valid phone number with at least 7 digits.");
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      const result = await authClient.updateUser({ name: cleanName, phoneNumber: cleanPhone });
      if (result.error) throw new Error(result.error.message || "Your profile could not be updated.");
      toast.success("Your profile has been updated.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your profile could not be updated.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isPending) return <main className="dashboard-page profile-page"><div className="dashboard-shell"><div className="requests-empty" role="status">Loading your profile…</div></div></main>;

  return (
    <main className="dashboard-page profile-page">
      <div className="dashboard-shell profile-shell">
        <Link className="request-back-link" href="/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Customer dashboard</Link>
        <header className="profile-page-heading"><span className="dashboard-eyebrow"><UserRound size={15} aria-hidden="true" /> CUSTOMER ACCOUNT</span><h1>Your profile.</h1><p className="dashboard-description">Keep your contact information current for smooth collections.</p></header>
        <section className="profile-card">
          <div className="profile-card-intro"><span className="profile-large-avatar"><UserRound size={26} aria-hidden="true" /></span><div><span>PROFILE DETAILS</span><h2>Personal information</h2><p>Email address stays attached to your account and cannot be changed here.</p></div></div>
          {error && <div className="request-form-error" role="alert">{error}</div>}
          <form className="profile-form" onSubmit={saveProfile}>
            <label>Full name<div className="profile-input-wrap"><UserRound size={17} aria-hidden="true" /><input autoComplete="name" maxLength={100} value={name} onChange={(event) => setName(event.target.value)} required /></div></label>
            <label>Email address<div className="profile-input-wrap is-readonly"><Mail size={17} aria-hidden="true" /><input type="email" autoComplete="email" value={user?.email ?? ""} readOnly /></div><small>Email changes are not available from this page.</small></label>
            <label>Phone number<div className="profile-input-wrap"><Phone size={17} aria-hidden="true" /><input type="tel" autoComplete="tel" maxLength={24} value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} required /></div></label>
            <div className="profile-form-footer"><p><Check size={15} aria-hidden="true" /> Only your name and phone number can be updated here.</p><button type="submit" disabled={isSaving || isPending}><Save size={16} aria-hidden="true" />{isSaving ? "Saving…" : "Save profile"}</button></div>
          </form>
        </section>
      </div>
    </main>
  );
}
