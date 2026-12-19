import styles from "./loading-rows.module.css";

export function LoadingRows({ label }: { label: string }) {
  return (
    <div className={styles.rows} role="status" aria-label={label}>
      <span className={styles.label}><span className={styles.spinner} aria-hidden="true" />{label}…</span>
      {[0, 1, 2].map((row) => (
        <div className={styles.row} key={row} aria-hidden="true">
          <span /><span /><span />
        </div>
      ))}
    </div>
  );
}
