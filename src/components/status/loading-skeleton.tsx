import styles from "./loading.module.css";

export function LoadingSkeleton({ label = "Loading page" }: { label?: string }) {
  return (
    <div className={styles.loading} role="status" aria-label={label}>
      <span className={styles.srOnly}>{label}…</span>
      <div aria-hidden="true" className={styles.line} />
      <div aria-hidden="true" className={styles.shortLine} />
      <div aria-hidden="true" className={styles.cards}>
        {Array.from({ length: 3 }, (_, index) => <div className={styles.card} key={index} />)}
      </div>
    </div>
  );
}
