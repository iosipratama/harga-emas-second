import styles from "./PriceError.module.css";

/** Shown only when no price could be fetched at all (e.g. the very first build). */
export function PriceError({ message }: { message?: string }) {
  return (
    <div className={styles.error} role="alert">
      <strong className={styles.title}>Harga belum bisa diambil.</strong>
      <p className={styles.text}>Sumber data sedang tidak bisa diakses. Coba muat ulang beberapa saat lagi.</p>
      {message && <code className={styles.code}>{message}</code>}
    </div>
  );
}
