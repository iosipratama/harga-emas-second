import styles from "./Callout.module.css";

/** Small dark card for a closing message, e.g. "Masih ragu? Jangan bayar." */
export function Callout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={styles.callout}>
      <span className={styles.title}>{title}</span>
      <span className={styles.text}>{children}</span>
    </div>
  );
}
