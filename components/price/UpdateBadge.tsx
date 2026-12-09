import { formatWib } from "@/lib/format";
import styles from "./UpdateBadge.module.css";

/** Pill with a green dot: "Update 9 Des 2026, 14.43 WIB". */
export function UpdateBadge({ iso }: { iso: string }) {
  return (
    <div className={styles.badge}>
      <span className={styles.dot} aria-hidden="true" />
      <time dateTime={iso} className={styles.text}>
        Update {formatWib(iso)}
      </time>
    </div>
  );
}
