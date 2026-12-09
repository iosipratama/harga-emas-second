// White cards and the row types that go inside them.

import { Icon } from "./Icon";
import styles from "./Card.module.css";

type CardProps = {
  children: React.ReactNode;
  /**
   * "list": children are rows separated by dividers (CardItem, CardKeyValue).
   * "padded": free content with padding (headings, CheckItem, paragraphs).
   */
  variant?: "list" | "padded";
  /** Gap between children when padded. */
  gap?: "sm" | "md";
  className?: string;
};

export function Card({ children, variant = "list", gap = "md", className = "" }: CardProps) {
  const variantClass = variant === "padded" ? `${styles.padded} ${styles[`gap-${gap}`]}` : styles.list;
  return <div className={`${styles.card} ${variantClass} ${className}`}>{children}</div>;
}

type ItemProps = {
  title: string;
  /** Left marker: a colored dot or a step number. */
  marker: { dot: string } | { step: number };
  /** Small pill next to the title, e.g. "CertiCard". */
  tag?: string;
  /** Secondary note below the text. */
  note?: string;
  children: React.ReactNode;
};

/** Row with a marker, title and description. Used for price zones and authenticity steps. */
export function CardItem({ title, marker, tag, note, children }: ItemProps) {
  return (
    <div className={styles.item}>
      {"dot" in marker ? (
        <span className={styles.dot} style={{ background: marker.dot }} aria-hidden="true" />
      ) : (
        <span className={styles.step}>{marker.step}</span>
      )}
      <div className={"step" in marker ? `${styles.itemBody} ${styles.itemBodyStep}` : styles.itemBody}>
        <div className={styles.itemHead}>
          <span className={styles.itemTitle}>{title}</span>
          {tag && <span className={styles.tag}>{tag}</span>}
        </div>
        <span className={styles.itemText}>{children}</span>
        {note && <span className={styles.itemNote}>{note}</span>}
      </div>
    </div>
  );
}

/** Label on the left, value on the right. */
export function CardKeyValue({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className={styles.keyValue}>
      <span className={styles.key}>{label}</span>
      <span className={styles.value}>{value}</span>
    </div>
  );
}

/** Line with a green check mark. */
export function CheckItem({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.check}>
      <Icon name="check" strokeWidth={2.2} className={styles.checkIcon} />
      <span>{children}</span>
    </div>
  );
}
