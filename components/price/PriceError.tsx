import styles from "./PriceError.module.css";

/** Keep only the first line of each source's error; the full text goes to the build log. */
function shorten(message: string): string {
  return message
    .split(" | ")
    .map((part) => part.split(/ Call log:| Browser logs:|\n/)[0].slice(0, 160))
    .join(" | ");
}

/** Shown only when no price could be fetched at all (e.g. the very first build). */
export function PriceError({ message }: { message?: string }) {
  return (
    <div className={styles.error} role="alert">
      <strong className={styles.title}>Harga belum bisa diambil.</strong>
      <p className={styles.text}>Sumber data sedang tidak bisa diakses. Coba muat ulang beberapa saat lagi.</p>
      {message && <code className={styles.code}>{shorten(message)}</code>}
    </div>
  );
}
