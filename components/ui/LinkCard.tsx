import Link from "next/link";
import { pageAfter } from "@/lib/site";
import { Icon, type IconName } from "./Icon";
import styles from "./LinkCard.module.css";

type Props = {
  href: string;
  title: string;
  /** Small text above the title ("Selanjutnya") */
  kicker?: string;
  /** Small text below the title */
  subtitle?: string;
  icon?: IconName;
};

/** Full-width card link with a chevron. */
export function LinkCard({ href, title, kicker, subtitle, icon }: Props) {
  return (
    <Link href={href} className={icon ? `${styles.card} ${styles.withIcon}` : styles.card}>
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          <Icon name={icon} size={22} strokeWidth={1.8} />
        </span>
      )}
      <span className={styles.text}>
        {kicker && <span className={styles.kicker}>{kicker}</span>}
        <span className={styles.title}>{title}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </span>
      <Icon name="chevron" className={styles.chevron} />
    </Link>
  );
}

/** The "Selanjutnya" link to the next page in reading order (see lib/site.ts). */
export function NextPageLink({ current }: { current: string }) {
  const next = pageAfter(current);
  return <LinkCard href={next.href} kicker="Selanjutnya" title={next.nextLabel ?? next.label} />;
}
