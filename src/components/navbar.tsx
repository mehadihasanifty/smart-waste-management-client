"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUpRight, Menu, Recycle, UserRound, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/roles";
import { NotificationCenter } from "@/components/notification-center";

const publicLinks = [
  { label: "Home", href: "/" },
  { label: "About us", href: "/#about" },
  { label: "Services", href: "/services" },
  { label: "Categories", href: "/waste-categories" },
  { label: "Assistant", href: "/assistant" },
];

export function SiteNavbar({ dashboardLayout = false }: { dashboardLayout?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: sessionData, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const user = sessionData?.user;
  const role = (user as typeof user & { role?: string } | null)?.role;
  const dashboardHref = dashboardPathForRole(role);
  const displayName = user?.name?.trim() || user?.email || "Your account";
  const initials = displayName
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError("");
    try {
      const result = await authClient.signOut();
      if (result.error) {
        setSignOutError("We couldn't sign you out. Please try again.");
        return;
      }
      setMobileOpen(false);
      router.replace("/");
      router.refresh();
    } catch {
      setSignOutError("We couldn't sign you out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  const isWorkspacePath = ["/dashboard", "/operator", "/admin"].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isWorkspacePath && !dashboardLayout) return null;

  return (
    <motion.header
      className={`site-header${dashboardLayout ? " dashboard-site-header" : ""}`}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="announcement-bar">
        <div className="announcement-inner">
          <span className="announcement-dot" aria-hidden="true" />
          <p>Good habits make a greener city.</p>
          <Link href="/services" className="announcement-link">
            Discover our collection service <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <nav className="navbar" aria-label="Main navigation">
        <div className="navbar-inner">
          <Link href="/" className="brand" aria-label="Greenloop home" onClick={closeMobileMenu}>
            <motion.span
              className="brand-mark-wrap"
              whileHover={{ rotate: -7, scale: 1.06 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 330, damping: 17 }}
            >
              <Image src="/image/brand_logo.jpeg" alt="" width={42} height={42} priority />
            </motion.span>
            <span className="brand-copy">
              <span className="brand-name">Wastoria<span>.</span></span>
              <span className="brand-tagline">Building a Cleaner Future Through Smarter Waste Management.</span>
            </span>
          </Link>

          <div className="desktop-nav-links">
            {publicLinks.map((link) => {
              const active = link.href === "/"
                ? pathname === "/" && !activeHash
                : link.href.startsWith("/#")
                  ? pathname === "/" && link.href === `/${activeHash}`
                  : pathname === link.href;
              return (
                <motion.div key={link.label} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                  <Link href={link.href} className={`nav-link${active ? " nav-link-active" : ""}`}>
                    {link.label}
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <div className="navbar-actions">
            {isPending ? (
              <span className="auth-loading" aria-label="Checking sign-in status" />
            ) : user ? (
              <>
                <NotificationCenter />
                <Link className="dashboard-link" href={dashboardHref}>
                  Dashboard <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
                <details className="profile-menu">
                  <summary className="profile-trigger" aria-label={`Open ${displayName} profile menu`}>
                    {user.image ? (
                      <Image className="profile-photo" src={user.image} alt="" width={38} height={38} unoptimized />
                    ) : (
                      <span className="profile-initials">{initials || <UserRound size={17} />}</span>
                    )}
                    <span className="profile-name">{displayName.split(" ")[0]}</span>
                    <ArrowDown size={14} className="profile-chevron" aria-hidden="true" />
                  </summary>
                  <div className="profile-dropdown">
                    <div className="profile-dropdown-heading">
                      <span className="profile-dropdown-name">{displayName}</span>
                      {user.email && <span className="profile-dropdown-email">{user.email}</span>}
                      {role && <span className="role-chip">{role}</span>}
                    </div>
                    <Link href={`${dashboardHref}/profile`} className="dropdown-item">
                      <UserRound size={16} aria-hidden="true" /> Profile
                    </Link>
                    <button className="dropdown-item dropdown-logout" onClick={handleSignOut} disabled={signingOut}>
                      <ArrowUpRight size={16} aria-hidden="true" />
                      {signingOut ? "Signing out…" : "Logout"}
                    </button>
                    {signOutError && <p className="signout-error" role="alert">{signOutError}</p>}
                  </div>
                </details>
              </>
            ) : (
              <>
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                  <Link className="login-link" href="/login">Login</Link>
                </motion.div>
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                  <Link className="register-link" href="/register">
                    Register <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </motion.div>
              </>
            )}
          </div>

          <motion.button
            className="mobile-menu-button"
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((open) => !open)}
            whileTap={{ scale: 0.92 }}
            transition={{ type: "spring", stiffness: 380, damping: 20 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileOpen ? "close" : "open"}
                initial={{ opacity: 0, rotate: -35, scale: 0.75 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 35, scale: 0.75 }}
                transition={{ duration: 0.16 }}
                className="menu-icon-motion"
              >
                {mobileOpen ? <X size={21} /> : <Menu size={21} />}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>

        <AnimatePresence initial={false}>
          {mobileOpen && (
          <motion.div
            className="mobile-navigation"
            id="mobile-navigation"
            initial={{ opacity: 0, y: -8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -7, scale: 0.99 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mobile-link-list">
              {publicLinks.map((link, index) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.035 }}
                  whileHover={{ x: 4 }}
                >
                  <Link href={link.href} className="mobile-nav-link" onClick={closeMobileMenu}>
                    {link.label}<ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </motion.div>
              ))}
            </div>
            <div className="mobile-auth-actions">
              {isPending ? (
                <span className="auth-loading" aria-label="Checking sign-in status" />
              ) : user ? (
                <>
                  <p className="mobile-user-label">Signed in as <strong>{displayName}</strong></p>
                  <Link className="register-link mobile-primary" href={dashboardHref} onClick={closeMobileMenu}>
                    Open dashboard <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                  <Link className="mobile-profile-link" href={`${dashboardHref}/profile`} onClick={closeMobileMenu}>Profile</Link>
                  <button className="mobile-logout" onClick={handleSignOut} disabled={signingOut}>
                    {signingOut ? "Signing out…" : "Logout"}
                  </button>
                  {signOutError && <p className="signout-error" role="alert">{signOutError}</p>}
                </>
              ) : (
                <>
                  <Link href="/login" className="mobile-login" onClick={closeMobileMenu}>Login</Link>
                  <Link href="/register" className="register-link mobile-primary" onClick={closeMobileMenu}>
                    Register <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>
            <div className="mobile-menu-note"><Recycle size={16} aria-hidden="true" /> Better collections. Brighter communities.</div>
          </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
}
