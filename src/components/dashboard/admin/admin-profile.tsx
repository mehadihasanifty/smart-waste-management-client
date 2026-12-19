"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Check, Mail, Phone, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { ProfileImagePicker } from "@/components/dashboard/profile-image-picker";

type AdminProfileUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  image?: string | null;
};

export function AdminProfile() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as AdminProfileUser | undefined;

  if (isPending) {
    return <main className="dashboard-page profile-page"><div className="dashboard-shell"><div className="requests-empty" role="status">Loading your profile…</div></div></main>;
  }

  if (!user) {
    return <main className="dashboard-page profile-page"><div className="dashboard-shell"><div className="customer-dashboard-error" role="alert"><p>Your admin profile could not be loaded. Please sign in again.</p><Link href="/login">Go to login</Link></div></div></main>;
  }

  return <AdminProfileForm key={user.id} user={user} />;
}

function AdminProfileForm({ user }: { user: AdminProfileUser }) {
  const [name, setName] = useState(user.name ?? "");
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber ?? "");
  const [image, setImage] = useState(user.image ?? "");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phoneNumber.trim();
    if (cleanName.length < 2 || cleanName.length > 100) {
      setError("Enter a name between 2 and 100 characters.");
      return;
    }
    if (!/^[+()\d\s.-]{7,24}$/.test(cleanPhone) || cleanPhone.replace(/\D/g, "").length < 7) {
      setError("Enter a valid phone number with at least 7 digits.");
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      const result = await authClient.updateUser({ name: cleanName, phoneNumber: cleanPhone, image: image || null });
      if (result.error) throw new Error(result.error.message || "Your admin profile could not be updated.");
      toast.success("Your admin profile has been updated.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your admin profile could not be updated.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="dashboard-page profile-page admin-profile-page">
      <div className="dashboard-shell profile-shell">
        <Link className="request-back-link" href="/admin/dashboard"><ArrowLeft size={15} aria-hidden="true" /> Admin dashboard</Link>
        <header className="profile-page-heading"><span className="dashboard-eyebrow"><UserRound size={15} aria-hidden="true" /> ADMIN ACCOUNT</span><h1>Your profile.</h1><p className="dashboard-description">Update your account details and profile photo.</p></header>
        <section className="profile-card">
          <div className="profile-card-intro"><ProfileImagePicker image={image} onChange={setImage} disabled={isSaving} /><div><span>PROFILE DETAILS</span><h2>Admin information</h2><p>Your administrator role and email address cannot be changed here.</p></div></div>
          {error && <div className="request-form-error" role="alert">{error}</div>}
          <form className="profile-form" onSubmit={saveProfile}>
            <label>Full name<div className="profile-input-wrap"><UserRound size={17} aria-hidden="true" /><input autoComplete="name" maxLength={100} value={name} onChange={(event) => setName(event.target.value)} required /></div></label>
            <label>Email address<div className="profile-input-wrap is-readonly"><Mail size={17} aria-hidden="true" /><input type="email" autoComplete="email" value={user.email ?? ""} readOnly /></div><small>Email changes are not available from this page.</small></label>
            <label>Phone number<div className="profile-input-wrap"><Phone size={17} aria-hidden="true" /><input type="tel" autoComplete="tel" maxLength={24} value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} required /></div></label>
            <div className="profile-form-footer"><p><Check size={15} aria-hidden="true" /> Profile photo, name, and phone number are saved to your account.</p><button type="submit" disabled={isSaving}><Save size={16} aria-hidden="true" />{isSaving ? "Saving…" : "Save profile"}</button></div>
          </form>
        </section>
      </div>
    </main>
  );
}
