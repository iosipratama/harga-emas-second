import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { Icon } from "@/components/ui/Icon";
import styles from "./SiteHeader.module.css";

type Props = {
  /** On the menu page the right button closes the menu instead of opening it. */
  menuOpen?: boolean;
};

export function SiteHeader({ menuOpen = false }: Props) {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand}>
        <span className={styles.logo} aria-hidden="true">
          <span className={styles.logoBar} />
        </span>
        <span className={styles.name}>{SITE_NAME}</span>
      </Link>
      <Link
        href={menuOpen ? "/" : "/menu"}
        aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
        className={styles.menuButton}
      >
        <Icon name={menuOpen ? "close" : "menu"} size={22} strokeWidth={1.8} />
      </Link>
    </header>
  );
}
