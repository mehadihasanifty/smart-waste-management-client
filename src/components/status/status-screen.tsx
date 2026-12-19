import Link from "next/link";
import { AlertCircle, ArrowLeft, Home, LockKeyhole, ShieldAlert } from "lucide-react";
import styles from "./status.module.css";

type StatusKind = "not-found" | "server-error" | "unauthorized" | "access-denied";

const details = {
  "not-found": { code: "404", title: "Page not found", message: "This page may have moved or the address may be incorrect.", icon: AlertCircle },
  "server-error": { code: "500", title: "Something went wrong", message: "We couldn't finish loading this page. Please try again or return home.", icon: AlertCircle },
  unauthorized: { code: "401", title: "Sign in required", message: "Please sign in to continue to this page.", icon: LockKeyhole },
  "access-denied": { code: "403", title: "Access denied", message: "Your account doesn't have permission to view this page.", icon: ShieldAlert },
};

export function StatusScreen({ kind, onRetry }: { kind: StatusKind; onRetry?: () => void }) {
  const { code, title, message, icon: Icon } = details[kind];
  return (
    <main id="home" className={styles.page}>
      <section className={styles.card} aria-labelledby="status-title">
        <span className={styles.icon}><Icon size={26} aria-hidden="true" /></span>
        <span className={styles.code}>WASTORIA · {code}</span>
        <h1 id="status-title">{title}</h1>
        <p>{message}</p>
        <div className={styles.actions}>
          {onRetry && <button type="button" onClick={onRetry}><ArrowLeft size={16} aria-hidden="true" /> Try again</button>}
          {kind === "unauthorized" && <Link href="/login">Sign in</Link>}
          <Link href="/"><Home size={16} aria-hidden="true" /> Return home</Link>
        </div>
      </section>
    </main>
  );
}
